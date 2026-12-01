import { uploadRemoteImage } from "./api";
import { isLocalCmsSession, loadCmsSession } from "./storage";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

const UNSUPPORTED_IMAGE_EXT = new Set(["heic", "heif", "avif", "bmp", "tiff", "tif"]);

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

const assertServerSupportedImage = (file: File) => {
  const type = resolveImageContentType(file).toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (type.startsWith("image/heic") || type.startsWith("image/heif") || type === "image/avif" || type === "image/bmp") {
    throw new Error(
      `«${file.name}»: формат ${type.replace("image/", "").toUpperCase()} сервер не принимает. Сохраните как JPEG или PNG и загрузите снова.`,
    );
  }
  if (UNSUPPORTED_IMAGE_EXT.has(ext)) {
    throw new Error(
      `«${file.name}»: расширение .${ext} не поддерживается. Нужны JPEG, PNG, WebP или GIF.`,
    );
  }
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

const isPersistableImageUrl = (url: string) => /^https?:\/\//i.test(url.trim()) || url.trim().startsWith("/");

const formatUploadError = (status: number, serverMessage?: string) => {
  if (status === 401) {
    return "Сессия CMS истекла. Выйдите и войдите снова.";
  }
  if (status === 503) {
    return serverMessage ?? "API загрузки недоступен. Проверьте config.php и права на uploads/cms.";
  }
  if (status === 413) {
    return "Файл больше 10 МБ.";
  }
  return serverMessage ?? `Ошибка загрузки (${status})`;
};

export const uploadCmsImage = async (file: File) => {
  assertServerSupportedImage(file);
  const prepared = await prepareImageFileForUpload(file);
  const session = loadCmsSession();

  if (!session) {
    throw new Error("Сессия CMS не найдена. Войдите в админку заново.");
  }

  if (isLocalCmsSession(session)) {
    throw new Error(
      "Сейчас local-сессия (только браузер). Выйдите и войдите снова — нужен серверный вход, иначе фото объявления не попадут на хостинг.",
    );
  }

  try {
    const url = await uploadRemoteImage(prepared, session.token);
    if (!isPersistableImageUrl(url)) {
      throw new Error("API вернул некорректный URL файла.");
    }
    return url;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(formatUploadError(0, error.message));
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
  const session = loadCmsSession();
  if (!session) return "Войдите в CMS, чтобы загружать изображения.";
  if (isLocalCmsSession(session)) {
    return "Активна local-сессия: новое объявление сохранится только в этом браузере, фото на сервер не загрузятся. Выйдите и войдите снова (серверный вход).";
  }
  return null;
};
