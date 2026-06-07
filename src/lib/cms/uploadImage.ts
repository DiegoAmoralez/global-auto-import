import { isLocalCmsSession, loadCmsSession } from "./storage";
import {
  assertSupabaseStorageKeyConfigured,
  isSupabaseStorageKeyConfigured,
  supabase,
  SUPABASE_STORAGE_KEY_HINT,
} from "./supabase";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  heif: "image/heif",
  avif: "image/avif",
  bmp: "image/bmp",
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const COMPRESS_THRESHOLD_BYTES = 2 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 2400;

export const resolveImageContentType = (file: File) => {
  if (file.type && file.type !== "application/octet-stream") {
    return file.type;
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? "image/jpeg";
};

const canCompressInBrowser = (file: File) => {
  const type = resolveImageContentType(file);
  return type === "image/jpeg" || type === "image/png" || type === "image/webp";
};

export const prepareImageFileForUpload = async (file: File): Promise<File> => {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`Файл «${file.name}» больше 10 МБ. Сожмите или выберите другой.`);
  }

  if (file.size <= COMPRESS_THRESHOLD_BYTES || !canCompressInBrowser(file)) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        if (width >= height) {
          height = Math.round((height / width) * MAX_IMAGE_DIMENSION);
          width = MAX_IMAGE_DIMENSION;
        } else {
          width = Math.round((width / height) * MAX_IMAGE_DIMENSION);
          height = MAX_IMAGE_DIMENSION;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }

          const nextName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
          resolve(new File([blob], nextName, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.85,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
};

const buildStoragePath = (fileName: string) => {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-") || "photo.jpg";
  const uniqueId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `cars/${Date.now()}-${uniqueId}-${safeName}`;
};

const isPersistableImageUrl = (url: string) => /^https?:\/\//i.test(url.trim());

const formatUploadError = (status: number, serverMessage?: string) => {
  if (status === 401) {
    return "Сессия CMS истекла. Выйдите и войдите снова как malukalo.";
  }
  if (status === 503) {
    return "На Vercel не настроены SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY. Добавьте их и сделайте redeploy.";
  }
  if (status === 413) {
    return "Файл больше 10 МБ.";
  }
  if (serverMessage?.toLowerCase().includes("bucket")) {
    return `${serverMessage} Выполните SQL из supabase/migrations/20260607150000_repair_cms_images_storage.sql`;
  }
  return serverMessage ?? `Ошибка загрузки (${status})`;
};

const uploadCmsImageDirect = async (file: File) => {
  assertSupabaseStorageKeyConfigured();
  const contentType = resolveImageContentType(file);
  const path = buildStoragePath(file.name);
  const { error } = await supabase.storage.from("cms-images").upload(path, file, {
    contentType,
    upsert: false,
    cacheControl: "3600",
  });

  if (error) {
    if (/bucket|not found|row-level security|policy/i.test(error.message)) {
      throw new Error(`${error.message}. В Supabase SQL Editor выполните repair_cms_images_storage.sql.`);
    }
    throw new Error(error.message);
  }

  return supabase.storage.from("cms-images").getPublicUrl(path).data.publicUrl;
};

const uploadCmsImageViaApi = async (file: File, token: string) => {
  const contentType = resolveImageContentType(file);
  const response = await fetch("/api/upload-cms-image", {
    method: "POST",
    headers: {
      "Content-Type": contentType,
      "X-File-Name": encodeURIComponent(file.name),
      "X-Cms-Token": token,
    },
    body: file,
  });

  const payload = (await response.json().catch(() => ({}))) as { url?: string; error?: string };

  if (!response.ok) {
    throw new Error(formatUploadError(response.status, payload.error));
  }

  if (!payload.url) {
    throw new Error("Storage не вернул URL файла.");
  }

  return payload.url;
};

const shouldFallbackToDirectUpload = (error: unknown) => {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("upload service not configured") ||
    message.includes("503") ||
    message.includes("404") ||
    message.includes("upload failed (404)")
  );
};

const finishUpload = (url: string) => {
  if (!isPersistableImageUrl(url)) {
    throw new Error("Storage вернул некорректный URL.");
  }
  return url;
};

export const uploadCmsImage = async (file: File) => {
  const prepared = await prepareImageFileForUpload(file);
  const session = loadCmsSession();

  if (!session) {
    throw new Error("Сессия CMS не найдена. Войдите в админку заново.");
  }

  if (isLocalCmsSession(session)) {
    try {
      return finishUpload(await uploadCmsImageDirect(prepared));
    } catch (error) {
      if (error instanceof TypeError && /failed to fetch/i.test(error.message)) {
        throw new Error(
          "Не удалось загрузить в Supabase Storage. Выполните repair_cms_images_storage.sql и задайте VITE_SUPABASE_ANON_KEY в .env.local.",
        );
      }
      throw error;
    }
  }

  try {
    return finishUpload(await uploadCmsImageViaApi(prepared, session.token));
  } catch (apiError) {
    if (!shouldFallbackToDirectUpload(apiError)) {
      throw apiError;
    }
  }

  try {
    return finishUpload(await uploadCmsImageDirect(prepared));
  } catch (error) {
    if (error instanceof TypeError && /failed to fetch/i.test(error.message)) {
      throw new Error(
        "Не удалось связаться с Supabase. Проверьте VITE_SUPABASE_ANON_KEY и bucket cms-images.",
      );
    }
    throw error;
  }
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const uploadCmsImages = async (files: File[], onProgress?: (done: number, total: number) => void) => {
  const urls: string[] = [];
  const errors: string[] = [];

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    try {
      urls.push(await uploadCmsImage(file));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Неизвестная ошибка";
      errors.push(`${file.name}: ${message}`);
    }

    onProgress?.(index + 1, files.length);

    if (index < files.length - 1) {
      await sleep(120);
    }
  }

  return { urls, errors };
};

export const getCmsUploadSessionHint = () => {
  if (!isSupabaseStorageKeyConfigured()) return SUPABASE_STORAGE_KEY_HINT;
  return null;
};
