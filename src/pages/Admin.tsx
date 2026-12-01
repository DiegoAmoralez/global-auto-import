import { useMemo, useRef, useState, useEffect, type ChangeEvent, type DragEvent, type FormEvent, type ReactNode } from "react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { uploadCmsImages, getCmsUploadSessionHint } from "@/lib/cms/uploadImage";
import { ADMIN_RELEASE, markAdminVersionSeen, shouldShowAdminReleaseNotes } from "@/lib/cms/adminUpdates";
import { sanitizeCarListingImages } from "@/lib/cms/storage";
import { useCms } from "@/lib/cms/useCms";
import { createDefaultCalculatorSettings, resolveCalculatorCountrySettings } from "@/lib/calculator/countrySettings";
import { COUNTRY_ID_TO_LABEL } from "@/lib/calculator/sourceCountries";
import { CALCULATOR_CURRENCIES, formatUsdRate } from "@/lib/currency/exchangeRates";
import { useExchangeRates } from "@/lib/currency/useExchangeRates";
import {
  applySiteContentSlice,
  buildCmsContentDiff,
  isSiteContentDirty,
  pickSiteContentSlice,
} from "@/lib/cms/contentDiff";
import { type CalculatorCountrySettings, type CalculatorSettings, type CarCondition, type CarCountry, type CarListing, type CmsContent, type CmsRole, type CreateCmsUserInput, type DriveType, type EngineType, type ImportCountry, type RegionBenefit } from "@/lib/cms/types";
import { getCarPreviewImage } from "@/lib/cms/carListingUi";

const countries: CarCountry[] = ["Корея", "Китай", "США", "Европа", "ОАЭ"];
const engines: EngineType[] = ["Бензин", "Дизель", "Гибрид", "Электро"];
const drives: DriveType[] = ["Передний", "Задний", "Полный"];
const conditions: CarCondition[] = ["Новый", "С пробегом"];
const roleLabels: Record<CmsRole, string> = { admin: "Админ", editor: "Редактор", viewer: "Просмотр" };
const inputClass = "h-11 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none transition-colors focus:border-accent disabled:cursor-not-allowed disabled:opacity-60";
const textareaClass = "min-h-28 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-accent disabled:cursor-not-allowed disabled:opacity-60";

const serializeRegionBenefits = (benefits: RegionBenefit[]) => benefits.map((b) => `${b.title}|${b.text}`).join("\n");

const parseRegionBenefits = (raw: string): RegionBenefit[] =>
  raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const pipe = line.indexOf("|");
      if (pipe === -1) return { title: line, text: "" };
      return { title: line.slice(0, pipe).trim(), text: line.slice(pipe + 1).trim() };
    });

const normalizeCalculatorAddonId = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 48);

const CalculatorAddonIdField = ({
  addonId,
  disabled,
  onCommit,
}: {
  addonId: string;
  disabled: boolean;
  onCommit: (currentId: string, rawValue: string) => void;
}) => {
  const [draft, setDraft] = useState(addonId);

  useEffect(() => {
    setDraft(addonId);
  }, [addonId]);

  return (
    <>
      <input
        disabled={disabled}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => onCommit(addonId, draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        className={`${inputClass} font-mono text-xs`}
        aria-label="Id услуги"
        spellCheck={false}
      />
      <p className="mt-1 text-xs text-muted-foreground">Латиница, цифры, дефис. Уникальный ключ в калькуляторе.</p>
    </>
  );
};

const ContentEditorGroup = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
  <section className="rounded-3xl border border-border bg-card/40 p-5 shadow-sm">
    <h3 className="text-lg font-bold tracking-tight">{title}</h3>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 space-y-2">{children}</div>
  </section>
);

const EditorSpoiler = ({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) => {
  const [open, setOpen] = useState(defaultOpen ?? false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-2xl border border-border bg-background">
      <CollapsibleTrigger
        type="button"
        className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold outline-none transition-colors duration-200 ease-out hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out", open && "rotate-180")}
          aria-hidden
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden border-t border-border">
        <div className="space-y-4 px-4 py-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const countryFlags: Record<CarCountry, string> = {
  Корея: "🇰🇷",
  Китай: "🇨🇳",
  США: "🇺🇸",
  Европа: "🇪🇺",
  ОАЭ: "🇦🇪",
};

const parseOptionalNumber = (raw: string) => {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : 0;
};

const createCar = (sortOrder: number, prefix = "car"): CarListing => ({
  id: `${prefix}-${Date.now()}`,
  title: "",
  year: 0,
  country: "" as CarCountry,
  flag: "",
  priceAbroad: 0,
  turnkey: 0,
  mileage: 0,
  engine: "" as EngineType,
  drive: undefined,
  condition: undefined,
  image: "",
  images: [],
  delivery: "",
  /** Public pages filter published===true; default on so new ads appear on the site. */
  published: true,
  featured: false,
  booked: false,
  sortOrder,
});

const getCarPhotos = (car: CarListing) => Array.from(new Set([car.image, ...(car.images ?? [])].map((image) => image.trim()).filter(Boolean)));

const isImageFile = (file: File) =>
  file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp)$/i.test(file.name);

const filterImageFiles = (files: File[]) => files.filter(isImageFile);

const SERVER_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";

type CarEditorTarget = "cars" | "inventory";

const Admin = () => {
  const { content, users, currentUser, role, canEdit, canAdmin, isAuthenticated, login, logout, createUser, deleteUser, updateContent } = useCms();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"cars" | "inventory" | "content" | "accounts">("cars");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [carEditorOpen, setCarEditorOpen] = useState(false);
  const [carEditorTarget, setCarEditorTarget] = useState<CarEditorTarget>("cars");
  const [carEditorIsNew, setCarEditorIsNew] = useState(false);
  const [carEditorDraft, setCarEditorDraft] = useState<CarListing | null>(null);
  const [carEditorPhotoPreview, setCarEditorPhotoPreview] = useState("");
  const [uploadingCarPhoto, setUploadingCarPhoto] = useState(false);
  const [carPhotoUploadProgress, setCarPhotoUploadProgress] = useState<{ done: number; total: number } | null>(null);
  const [accountForm, setAccountForm] = useState<CreateCmsUserInput>({ name: "", username: "", password: "", role: "editor" });
  const [releaseNotesOpen, setReleaseNotesOpen] = useState(false);
  const sortedCars = useMemo(() => [...content.cars].sort((a, b) => a.sortOrder - b.sortOrder), [content.cars]);
  const sortedInventoryCars = useMemo(() => [...content.inventoryCars].sort((a, b) => a.sortOrder - b.sortOrder), [content.inventoryCars]);
  const uploadSessionHint = useMemo(() => getCmsUploadSessionHint(), [isAuthenticated, currentUser?.id]);

  useEffect(() => {
    if (!isAuthenticated) {
      setReleaseNotesOpen(false);
      return;
    }
    setReleaseNotesOpen(shouldShowAdminReleaseNotes());
  }, [isAuthenticated]);

  const handleDismissReleaseNotes = () => {
    markAdminVersionSeen(ADMIN_RELEASE.version);
    setReleaseNotesOpen(false);
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const result = await login(loginUsername.trim(), loginPassword.trim());
      if (result === false) {
        toast({
          title: "Вход не выполнен",
          description: "Неверный логин/пароль или API не вернул сессию. Проверьте /api/login.php и БД.",
          variant: "destructive",
        });
        return;
      }
      if (result === "local") {
        toast({
          title: "Вход локальный (local:)",
          description:
            "Только для локальной разработки. На хостинге нужен серверный вход — проверьте PHP API.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Вход выполнен",
          description: "Серверная сессия активна — фото объявлений уходят в /uploads/cms, карточки сохраняются в БД.",
        });
      }
      setLoginPassword("");
    } catch (error) {
      const description =
        error instanceof Error
          ? error.message
          : "Не удалось вызвать /api/login.php. Проверьте SSL-сертификат хоста и сеть.";
      toast({ title: "Серверный вход не выполнен", description, variant: "destructive" });
    }
  };

  const openCarEditor = (target: CarEditorTarget, car: CarListing, isNew: boolean) => {
    setCarEditorTarget(target);
    setCarEditorIsNew(isNew);
    setCarEditorDraft({ ...car, images: [...(car.images ?? [])] });
    setCarEditorPhotoPreview("");
    setCarEditorOpen(true);
  };

  const handleOpenNewCar = (target: CarEditorTarget) => {
    if (!canEdit) return;
    const list = target === "cars" ? content.cars : content.inventoryCars;
    const prefix = target === "cars" ? "car" : "stock";
    const next = createCar(list.length + 1, prefix);
    openCarEditor(target, next, true);
  };

  const handleOpenEditCar = (target: CarEditorTarget, car: CarListing) => {
    openCarEditor(target, car, false);
  };

  const handleUpdateCarDraft = <K extends keyof CarListing>(field: K, value: CarListing[K]) => {
    setCarEditorDraft((current) => (current ? { ...current, [field]: value } : current));
  };

  const patchCarDraft = (patch: Partial<CarListing>) => {
    setCarEditorDraft((current) => (current ? { ...current, ...patch } : current));
  };

  const handleUploadCarDraftPhotos = async (files: File[]) => {
    if (!carEditorDraft || files.length === 0) return;
    const imageFiles = filterImageFiles(files);
    if (imageFiles.length === 0) {
      toast({ title: "Нужны изображения", description: "Выберите файлы JPEG, PNG, WebP или GIF (не HEIC).", variant: "destructive" });
      return;
    }

    setUploadingCarPhoto(true);
    setCarPhotoUploadProgress({ done: 0, total: imageFiles.length });

    try {
      const { urls, errors } = await uploadCmsImages(imageFiles, (done, total) => {
        setCarPhotoUploadProgress({ done, total });
      });

      if (urls.length > 0) {
        setCarEditorDraft((current) => {
          if (!current) return current;
          const sanitized = sanitizeCarListingImages({
            ...current,
            image: current.image,
            images: Array.from(new Set([...getCarPhotos(current), ...urls])),
          });
          return sanitized;
        });
        setCarEditorPhotoPreview(urls[urls.length - 1]);
      }

      if (errors.length === 0) {
        toast({
          title: "Фото загружены",
          description: urls.length === 1 ? "Добавлено 1 фото." : `Добавлено фото: ${urls.length}.`,
        });
        return;
      }

      toast({
        title: urls.length > 0 ? "Часть фото загружена" : "Фото не загружено",
        description: errors.slice(0, 2).join(" · "),
        variant: urls.length > 0 ? "default" : "destructive",
      });
    } catch (error: unknown) {
      const description =
        error && typeof error === "object" && "message" in error && typeof (error as { message: unknown }).message === "string"
          ? (error as { message: string }).message
          : "Проверьте серверный вход (не local:), формат JPEG/PNG/WebP/GIF и права на uploads/cms.";
      toast({ title: "Фото не загружено", description, variant: "destructive" });
    } finally {
      setUploadingCarPhoto(false);
      setCarPhotoUploadProgress(null);
    }
  };

  const handleDeleteCarDraftPhoto = (url: string) => {
    setCarEditorDraft((current) => {
      if (!current) return current;
      const images = getCarPhotos(current).filter((photo) => photo !== url);
      return { ...current, image: current.image === url ? images[0] ?? "" : current.image, images };
    });
    setCarEditorPhotoPreview((current) => (current === url ? "" : current));
  };

  const handleSaveCarDraft = async () => {
    if (!canEdit || !carEditorDraft) return;

    if (uploadingCarPhoto) {
      toast({ title: "Дождитесь загрузки фото", description: "Сохранение будет доступно после завершения загрузки.", variant: "destructive" });
      return;
    }

    const sanitized = sanitizeCarListingImages(carEditorDraft);
    const savedPhotos = getCarPhotos(sanitized);

    if (savedPhotos.length === 0 && carEditorPhotoPreview.startsWith("blob:")) {
      toast({
        title: "Фото не загружены на сервер",
        description:
          "Виден только предпросмотр в браузере. Дождитесь «Фото загружены» или выйдите из local-сессии и войдите на сервер, затем загрузите JPEG/PNG снова.",
        variant: "destructive",
      });
      return;
    }

    if (savedPhotos.length === 0) {
      toast({
        title: "Добавьте фото",
        description: "У нового объявления нужно хотя бы одно фото, загруженное на сервер.",
        variant: "destructive",
      });
      return;
    }

    const field = carEditorTarget === "cars" ? "cars" : "inventoryCars";
    const result = await updateContent((current) => {
      const list = current[field];
      const nextList = carEditorIsNew
        ? [...list, sanitized]
        : list.map((car) => (car.id === sanitized.id ? sanitized : car));
      return { ...current, [field]: nextList };
    });

    if (!result.ok) {
      toast({
        title: "Не сохранено",
        description: result.error ?? "Не удалось сохранить в CMS. Проверьте серверную сессию и api/save-content.php.",
        variant: "destructive",
      });
      return;
    }

    setCarEditorOpen(false);
    setCarEditorDraft(null);
    setCarEditorPhotoPreview("");
    const visibilityHint = sanitized.published
      ? carEditorTarget === "inventory"
        ? "Объявление видно в разделе «Авто в наличии»."
        : "Объявление видно в каталоге примеров."
      : "Сохранено как черновик — на сайте не появится, пока не включите «Показывать на сайте».";
    toast({
      title: carEditorIsNew ? "Авто добавлено" : "Изменения сохранены",
      description: result.warning ? `${visibilityHint} ${result.warning}` : visibilityHint,
      variant: sanitized.published ? "default" : "destructive",
    });
  };

  const handleDeleteCarDraft = () => {
    if (!canEdit || !carEditorDraft || carEditorIsNew) return;
    const field = carEditorTarget === "cars" ? "cars" : "inventoryCars";
    updateContent((current) => ({
      ...current,
      [field]: current[field].filter((car) => car.id !== carEditorDraft.id),
    }));
    setCarEditorOpen(false);
    setCarEditorDraft(null);
    toast({ title: "Авто удалено" });
  };

  const handleCarEditorOpenChange = (open: boolean) => {
    setCarEditorOpen(open);
    if (!open) {
      setCarEditorDraft(null);
      setCarEditorPhotoPreview("");
    }
  };

  const handleCreateAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await createUser(accountForm);
      setAccountForm({ name: "", username: "", password: "", role: "editor" });
      toast({ title: "Учетка создана" });
    } catch (error) {
      toast({ title: "Не удалось создать учетку", description: error instanceof Error ? error.message : "Проверьте данные.", variant: "destructive" });
    }
  };

  const handleDeleteAccount = async (userId: string) => {
    try {
      await deleteUser(userId);
      toast({ title: "Учетка удалена" });
    } catch (error) {
      toast({
        title: "Не удалось удалить учетку",
        description: error instanceof Error ? error.message : "Попробуйте ещё раз.",
        variant: "destructive",
      });
      throw error;
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
        <form onSubmit={handleLogin} className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-card">
          <p className="text-xs uppercase tracking-[0.28em] text-accent">Admin login</p>
          <h1 className="mt-3 text-3xl font-bold">Вход в CMS</h1>
          <div className="mt-6 space-y-4">
            <Field label="Логин">
              <input name="username" autoComplete="username" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Пароль">
              <input name="password" type="password" autoComplete="current-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Button type="submit" className="mt-6 w-full" size="lg">
            Войти
          </Button>
          <AnimatedLink to="/" className="mt-4 inline-flex w-full justify-center rounded-full border border-border px-5 py-3 text-sm font-semibold transition-colors duration-200 hover:bg-secondary">Вернуться на сайт</AnimatedLink>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground lg:px-8">
      <Dialog
        open={releaseNotesOpen}
        onOpenChange={(open) => {
          if (!open) {
            handleDismissReleaseNotes();
            return;
          }
          setReleaseNotesOpen(true);
        }}
      >
        <DialogContent className="max-w-lg rounded-3xl sm:rounded-3xl">
          <DialogHeader>
            <DialogTitle>{ADMIN_RELEASE.title}</DialogTitle>
            <DialogDescription>
              Версия <span className="font-mono text-foreground">{ADMIN_RELEASE.version}</span>
              {" · "}
              {ADMIN_RELEASE.dateLabel}
            </DialogDescription>
          </DialogHeader>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            {ADMIN_RELEASE.changes.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Это окно больше не появится, пока не выйдет следующая версия CMS.
          </p>
          <DialogFooter>
            <Button type="button" onClick={handleDismissReleaseNotes}>
              Понятно
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="mx-auto max-w-7xl">
        <header className="rounded-3xl border border-border bg-card p-6 shadow-card">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">CMS · {ADMIN_RELEASE.version}</p>
              <h1 className="mt-3 text-3xl font-bold lg:text-5xl">PKMOTORS CMS</h1>
              <AnimatedLink
                to="/"
                className="mt-4 inline-flex text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground"
              >
                ← На сайт
              </AnimatedLink>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 lg:ml-auto lg:shrink-0">
              <span className="rounded-full border border-border bg-background px-4 py-2 text-sm">
                {currentUser?.name} · {roleLabels[role]}
              </span>
              <Button type="button" variant="secondary" onClick={() => void logout()}>
                Выйти
              </Button>
            </div>
          </div>
        </header>

        {uploadSessionHint ? (
          <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
            {uploadSessionHint}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-[240px,1fr]">
          <aside className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            {(["cars", "inventory", "content", "accounts"] as const).map((tab) => (
              <button key={tab} disabled={(tab === "content" || tab === "accounts") && !canAdmin} onClick={() => setActiveTab(tab)} className={`mb-2 w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold ${activeTab === tab ? "bg-primary text-primary-foreground" : "hover:bg-secondary disabled:opacity-40"}`}>
                {tab === "cars" ? "Примеры авто" : tab === "inventory" ? "Авто в наличии" : tab === "content" ? "Контент сайта" : "Учетки"}
              </button>
            ))}
          </aside>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-card lg:p-8">
            {activeTab === "cars" && (
              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-bold">Примеры авто</h2>
                  <Button disabled={!canEdit} onClick={() => handleOpenNewCar("cars")}>
                    Добавить авто
                  </Button>
                </div>
                {sortedCars.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-border bg-background p-8 text-center text-muted-foreground">
                    Список пуст. Нажмите «Добавить авто», чтобы создать первую карточку.
                  </div>
                ) : (
                  <div className="space-y-5">
                    {countries.map((country) => {
                      const countryCars = sortedCars.filter((car) => car.country === country);
                      if (countryCars.length === 0) return null;
                      return (
                        <div key={country}>
                          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{country}</h3>
                          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {countryCars.map((car) => (
                              <AdminCarListCard key={car.id} car={car} onClick={() => handleOpenEditCar("cars", car)} />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {activeTab === "inventory" && (
              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold">Авто в наличии</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Отдельный список для публичной страницы «Авто в наличии».</p>
                  </div>
                  <Button disabled={!canEdit} onClick={() => handleOpenNewCar("inventory")}>
                    Добавить авто
                  </Button>
                </div>

                {sortedInventoryCars.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-border bg-background p-8 text-center text-muted-foreground">
                    Добавьте первое авто в наличии.
                  </div>
                ) : (
                  <div className="space-y-5">
                    {countries.map((country) => {
                      const countryCars = sortedInventoryCars.filter((car) => car.country === country);
                      if (countryCars.length === 0) return null;
                      return (
                        <div key={country}>
                          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{country}</h3>
                          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {countryCars.map((car) => (
                              <AdminCarListCard key={car.id} car={car} onClick={() => handleOpenEditCar("inventory", car)} />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            {activeTab === "content" && (
              <ContentEditor
                disabled={!canAdmin}
                savedContent={content}
                onSave={async (nextContent) => updateContent(() => nextContent)}
              />
            )}
            {activeTab === "accounts" && (
              <Accounts
                users={users}
                currentUserId={currentUser?.id ?? ""}
                form={accountForm}
                setForm={setAccountForm}
                onSubmit={handleCreateAccount}
                onDelete={handleDeleteAccount}
              />
            )}
          </section>
        </div>
      </div>

      <CarEditorModal
        open={carEditorOpen}
        onOpenChange={handleCarEditorOpenChange}
        draft={carEditorDraft}
        isNew={carEditorIsNew}
        target={carEditorTarget}
        canEdit={canEdit}
        photoPreview={carEditorPhotoPreview}
        uploadingPhoto={uploadingCarPhoto}
        uploadProgress={carPhotoUploadProgress}
        onDraftChange={handleUpdateCarDraft}
        onDraftPatch={patchCarDraft}
        onPhotoPreviewChange={setCarEditorPhotoPreview}
        onUploadPhotos={handleUploadCarDraftPhotos}
        onDeletePhoto={handleDeleteCarDraftPhoto}
        onSave={handleSaveCarDraft}
        onDelete={handleDeleteCarDraft}
      />
    </main>
  );
};

const Accounts = ({
  users,
  currentUserId,
  form,
  setForm,
  onSubmit,
  onDelete,
}: {
  users: { id: string; name: string; username: string; role: CmsRole }[];
  currentUserId: string;
  form: CreateCmsUserInput;
  setForm: (form: CreateCmsUserInput) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDelete: (id: string) => Promise<void>;
}) => {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const adminCount = users.filter((user) => user.role === "admin").length;
  const pendingUser = users.find((user) => user.id === pendingDeleteId) ?? null;

  const canDeleteUser = (user: { id: string; role: CmsRole }) => {
    if (user.id === currentUserId) return false;
    if (user.role === "admin" && adminCount <= 1) return false;
    return true;
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteId) return;
    setDeleting(true);
    try {
      await onDelete(pendingDeleteId);
      setPendingDeleteId(null);
    } catch {
      /* toast handled by parent */
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <h2 className="mb-5 text-2xl font-bold">Учетные записи</h2>
      <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-background p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Имя">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Логин">
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Пароль">
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Роль">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as CmsRole })} className={inputClass}>
              <option value="admin">Админ</option>
              <option value="editor">Редактор</option>
              <option value="viewer">Просмотр</option>
            </select>
          </Field>
        </div>
        <Button className="mt-5">Создать учетку</Button>
      </form>

      <div className="mt-6 grid gap-3">
        {users.map((user) => {
          const deletable = canDeleteUser(user);
          return (
            <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4">
              <div>
                <div className="font-semibold">
                  {user.name}{" "}
                  {user.id === currentUserId ? <span className="text-sm font-normal text-muted-foreground">(вы)</span> : null}
                </div>
                <div className="text-sm text-muted-foreground">
                  {user.username} · {roleLabels[user.role]}
                </div>
              </div>
              <Button
                type="button"
                variant="destructive"
                disabled={!deletable}
                aria-label={deletable ? `Удалить учетку ${user.username}` : `Удаление недоступно для ${user.username}`}
                title={
                  user.id === currentUserId
                    ? "Нельзя удалить свою учетку"
                    : user.role === "admin" && adminCount <= 1
                      ? "Нельзя удалить последнего администратора"
                      : undefined
                }
                onClick={() => setPendingDeleteId(user.id)}
              >
                Удалить
              </Button>
            </div>
          );
        })}
      </div>

      <AlertDialog open={Boolean(pendingDeleteId)} onOpenChange={(open) => !open && !deleting && setPendingDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить учетку?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingUser
                ? `Учетная запись «${pendingUser.name}» (${pendingUser.username}) будет удалена без возможности восстановления.`
                : "Учетная запись будет удалена без возможности восстановления."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Отмена</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                void handleConfirmDelete();
              }}
            >
              {deleting ? "Удаление…" : "Удалить"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const CarEditorModal = ({
  open,
  onOpenChange,
  draft,
  isNew,
  target,
  canEdit,
  photoPreview,
  uploadingPhoto,
  uploadProgress,
  onDraftChange,
  onDraftPatch,
  onPhotoPreviewChange,
  onUploadPhotos,
  onDeletePhoto,
  onSave,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: CarListing | null;
  isNew: boolean;
  target: CarEditorTarget;
  canEdit: boolean;
  photoPreview: string;
  uploadingPhoto: boolean;
  uploadProgress: { done: number; total: number } | null;
  onDraftChange: <K extends keyof CarListing>(field: K, value: CarListing[K]) => void;
  onDraftPatch: (patch: Partial<CarListing>) => void;
  onPhotoPreviewChange: (url: string) => void;
  onUploadPhotos: (files: File[]) => Promise<void>;
  onDeletePhoto: (url: string) => void;
  onSave: () => void;
  onDelete: () => void;
}) => {
  if (!draft) return null;

  const title = isNew ? "Новое авто" : "Редактирование авто";
  const description = target === "inventory" ? "Авто в наличии" : "Примеры авто на сайте";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-3xl sm:rounded-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-[220px,1fr]">
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            {(() => {
              const previewSrc =
                (draft.image && !draft.image.startsWith("blob:") ? draft.image : "") ||
                (photoPreview.startsWith("http") ? photoPreview : "");
              return previewSrc ? (
                <img src={previewSrc} alt={draft.title} className="aspect-[4/3] h-full w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center text-sm text-muted-foreground">
                  {uploadingPhoto ? "Загружаю фото…" : "Нет фото"}
                </div>
              );
            })()}
          </div>
          <div className="rounded-2xl border border-dashed border-border bg-card p-4">
            <div className="font-semibold">Фото карточки</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Загрузите сразу несколько фото — Ctrl/Cmd+клик или Shift+клик в проводнике, либо перетащите файлы в зону ниже.
            </p>
            <MultiPhotoUploadZone
              disabled={!canEdit}
              uploading={uploadingPhoto}
              progress={uploadProgress}
              onUpload={(files) => void onUploadPhotos(files)}
            />
            <PhotoGallery
              photos={getCarPhotos(draft)}
              mainPhoto={draft.image}
              disabled={!canEdit}
              onSelect={(url) => {
                onDraftChange("image", url);
                onPhotoPreviewChange(url);
              }}
              onDelete={onDeletePhoto}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Название">
            <input
              value={draft.title}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("title", e.target.value)}
              placeholder="Например, Hyundai Santa Fe"
              className={inputClass}
            />
          </Field>
          <Field label="Страна">
            <select
              value={draft.country || ""}
              disabled={!canEdit}
              onChange={(e) => {
                const next = e.target.value as CarCountry | "";
                if (!next) {
                  onDraftPatch({ country: "" as CarCountry, flag: "" });
                  return;
                }
                onDraftPatch({ country: next, flag: countryFlags[next] });
              }}
              className={inputClass}
            >
              <option value="">Выберите страну</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Год">
            <input
              type="number"
              value={draft.year || ""}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("year", parseOptionalNumber(e.target.value))}
              placeholder="2024"
              className={inputClass}
            />
          </Field>
          <Field label="Двигатель">
            <select
              value={draft.engine || ""}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("engine", (e.target.value || "") as EngineType)}
              className={inputClass}
            >
              <option value="">Выберите тип</option>
              {engines.map((engine) => (
                <option key={engine} value={engine}>
                  {engine}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Привод">
            <select
              value={draft.drive ?? ""}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("drive", (e.target.value || undefined) as DriveType | undefined)}
              className={inputClass}
            >
              <option value="">Выберите привод</option>
              {drives.map((drive) => (
                <option key={drive} value={drive}>
                  {drive}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Состояние">
            <select
              value={draft.condition ?? ""}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("condition", (e.target.value || undefined) as CarCondition | undefined)}
              className={inputClass}
            >
              <option value="">Выберите состояние</option>
              {conditions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Цена под ключ, USD">
            <input
              type="number"
              value={draft.turnkey || ""}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("turnkey", parseOptionalNumber(e.target.value))}
              placeholder="28000"
              className={inputClass}
            />
          </Field>
          {target === "inventory" && (
            <Field label="Средняя цена в Минске, USD">
              <input
                type="number"
                value={draft.priceAbroad || ""}
                disabled={!canEdit}
                onChange={(e) => onDraftChange("priceAbroad", parseOptionalNumber(e.target.value))}
                placeholder="20000"
                className={inputClass}
              />
            </Field>
          )}
          <Field label="Пробег, км">
            <input
              type="number"
              value={draft.mileage || ""}
              disabled={!canEdit}
              onChange={(e) => onDraftChange("mileage", parseOptionalNumber(e.target.value))}
              placeholder="62000"
              className={inputClass}
            />
          </Field>
          {target === "inventory" ? (
            <Field label="Статус/срок">
              <input
                value={draft.delivery}
                disabled={!canEdit}
                onChange={(e) => onDraftChange("delivery", e.target.value)}
                placeholder="В наличии / Под заказ / 7 дней"
                className={inputClass}
              />
            </Field>
          ) : null}
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input disabled={!canEdit} type="checkbox" checked={draft.published} onChange={(e) => onDraftChange("published", e.target.checked)} />
            Показывать на сайте
            {!draft.published ? (
              <span className="font-normal text-amber-700 dark:text-amber-300">(черновик — на сайте не видно)</span>
            ) : null}
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input disabled={!canEdit} type="checkbox" checked={draft.featured} onChange={(e) => onDraftChange("featured", e.target.checked)} />
            Выделить на сайте
          </label>
          {target === "inventory" ? (
            <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
              <input disabled={!canEdit} type="checkbox" checked={draft.booked} onChange={(e) => onDraftChange("booked", e.target.checked)} />
              Забронировано
            </label>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          {!isNew && canEdit ? (
            <Button type="button" variant="destructive" onClick={onDelete}>
              Удалить
            </Button>
          ) : null}
          <Button type="button" disabled={!canEdit} onClick={onSave}>
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const MultiPhotoUploadZone = ({
  disabled,
  uploading,
  progress,
  onUpload,
}: {
  disabled: boolean;
  uploading: boolean;
  progress: { done: number; total: number } | null;
  onUpload: (files: File[]) => void;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (list: FileList | File[]) => {
    const files = filterImageFiles(Array.from(list));
    if (files.length === 0) return;
    onUpload(files);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled && !uploading) setDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled || uploading) return;
    handleFiles(event.dataTransfer.files);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files ?? []);
    event.target.value = "";
  };

  const handleSelectClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "mt-4 rounded-2xl border border-dashed p-5 text-center transition-all duration-200 ease-out",
        dragging ? "border-accent bg-accent/10 shadow-sm" : "border-border bg-background/60",
        (disabled || uploading) && "opacity-60",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={SERVER_IMAGE_ACCEPT}
        multiple
        hidden
        disabled={disabled || uploading}
        onChange={handleInputChange}
      />
      <p className="text-sm text-muted-foreground">Перетащите сюда несколько фото</p>
      <p className="mt-1 text-xs text-muted-foreground">или выберите файлы на компьютере</p>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mt-4 transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98]"
        disabled={disabled || uploading}
        onClick={handleSelectClick}
      >
        Выбрать несколько фото
      </Button>
      {uploading && progress ? (
        <div className="mt-3 text-sm font-medium text-muted-foreground">
          Загружаю {progress.done} из {progress.total}…
        </div>
      ) : null}
    </div>
  );
};

const PhotoGallery = ({
  photos,
  mainPhoto,
  disabled,
  onSelect,
  onDelete,
}: {
  photos: string[];
  mainPhoto: string;
  disabled: boolean;
  onSelect: (url: string) => void;
  onDelete: (url: string) => void;
}) => {
  if (photos.length === 0) return null;
  return (
    <div className="mt-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Загруженные фото</div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {photos.map((url) => (
          <div
            key={url}
            className={`group relative overflow-hidden rounded-xl border bg-muted transition-all duration-200 hover:-translate-y-0.5 ${
              url === mainPhoto ? "border-accent ring-2 ring-accent/25" : "border-border"
            }`}
          >
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelect(url)}
              className="block w-full"
              title="Сделать главным фото"
            >
              <img src={url} alt="" className="aspect-square w-full object-cover" aria-hidden />
              {url === mainPhoto && (
                <span className="absolute bottom-1 left-1 right-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                  Главное
                </span>
              )}
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                onDelete(url);
              }}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground opacity-0 shadow-soft transition-opacity duration-200 hover:bg-destructive/90 group-hover:opacity-100 focus:opacity-100"
              aria-label="Удалить фото"
              title="Удалить фото"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ContentEditor = ({
  disabled,
  savedContent,
  onSave,
}: {
  disabled: boolean;
  savedContent: CmsContent;
  onSave: (nextContent: CmsContent) => Promise<{ ok: boolean; error?: string; warning?: string }>;
}) => {
  const { toast } = useToast();
  const { data: exchangeRates } = useExchangeRates();
  const [calculatorCountryId, setCalculatorCountryId] = useState<ImportCountry["id"]>("korea");
  const [draft, setDraft] = useState<CmsContent>(() => savedContent);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => isSiteContentDirty(savedContent, draft), [savedContent, draft]);
  const changes = useMemo(() => buildCmsContentDiff(savedContent, draft), [savedContent, draft]);

  useEffect(() => {
    if (!dirty) {
      setDraft(savedContent);
    }
  }, [savedContent, dirty]);

  const content = draft;

  const onUpdate = (updater: (current: CmsContent) => CmsContent) => {
    setDraft((current) => updater(current));
  };

  const calculatorCountry =
    content.countries.find((item) => item.id === calculatorCountryId) ?? content.countries[0];

  const calcCountrySettings = resolveCalculatorCountrySettings(calculatorCountry, content.calculator);

  const patchCalculatorCountry = (
    countryId: ImportCountry["id"],
    patch: (settings: CalculatorCountrySettings) => CalculatorCountrySettings,
  ) => {
    onUpdate((current) => ({
      ...current,
      countries: current.countries.map((item) => {
        if (item.id !== countryId) return item;
        const base = resolveCalculatorCountrySettings(item, current.calculator);
        return { ...item, calculatorSettings: patch(base) };
      }),
    }));
  };

  const updateGlobalCalculator = <K extends keyof CalculatorSettings>(field: K, value: CalculatorSettings[K]) => {
    onUpdate((current) => ({
      ...current,
      calculator: {
        ...createDefaultCalculatorSettings(),
        ...current.calculator,
        [field]: value,
      },
    }));
  };

  const handleOpenSaveConfirm = () => {
    if (disabled || !dirty) return;
    if (changes.length === 0) {
      toast({ title: "Нет изменений для сохранения" });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setSaving(true);
    try {
      const nextContent = applySiteContentSlice(savedContent, pickSiteContentSlice(draft));
      const result = await onSave(nextContent);
      if (!result.ok) {
        toast({
          title: "Не удалось сохранить",
          description: result.error ?? "Проверьте соединение и права доступа.",
          variant: "destructive",
        });
        return;
      }
      setDraft(nextContent);
      setConfirmOpen(false);
      toast({
        title: "Контент сохранён",
        description: result.warning ?? `Изменений: ${changes.length}`,
      });
    } catch (error) {
      toast({
        title: "Не удалось сохранить",
        description: error instanceof Error ? error.message : "Попробуйте ещё раз.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraft(savedContent);
    setConfirmOpen(false);
  };

  const globalCalc = content.calculator ?? createDefaultCalculatorSettings();

  const updateSiteSettings = <K extends keyof typeof content.siteSettings>(
    field: K,
    value: (typeof content.siteSettings)[K],
  ) => {
    onUpdate((current) => ({ ...current, siteSettings: { ...current.siteSettings, [field]: value } }));
  };

  const updateHero = <K extends keyof typeof content.hero>(field: K, value: (typeof content.hero)[K]) => {
    onUpdate((current) => ({ ...current, hero: { ...current.hero, [field]: value } }));
  };

  const updateContacts = <K extends keyof typeof content.contacts>(
    field: K,
    value: (typeof content.contacts)[K],
  ) => {
    onUpdate((current) => ({ ...current, contacts: { ...current.contacts, [field]: value } }));
  };

  const handleCalculatorAddonIdChange = (addonId: string, rawValue: string) => {
    const nextId = normalizeCalculatorAddonId(rawValue);
    patchCalculatorCountry(calculatorCountryId, (settings) => {
      if (!nextId) return settings;
      if (settings.addons.some((item) => item.id !== addonId && item.id === nextId)) {
        toast({
          title: "Такой id уже занят",
          description: "У каждой услуги должен быть уникальный id.",
          variant: "destructive",
        });
        return settings;
      }
      return {
        ...settings,
        addons: settings.addons.map((item) => (item.id === addonId ? { ...item, id: nextId } : item)),
      };
    });
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Контент сайта</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Редактируйте ключевые данные сайта. Кнопка «Сохранить» появляется после изменений; перед записью покажем сводку.
          </p>
        </div>
        {dirty ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" disabled={disabled || saving} onClick={handleDiscard}>
              Отменить
            </Button>
            <Button type="button" disabled={disabled || saving} onClick={handleOpenSaveConfirm}>
              Сохранить
            </Button>
          </div>
        ) : null}
      </div>

      {dirty ? (
        <div className="mb-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
          Есть несохранённые изменения контента ({changes.length}). Нажмите «Сохранить», чтобы записать их в CMS.
        </div>
      ) : null}

      <div className="space-y-6">
        <ContentEditorGroup
          title="Заявки с форм"
          description="Куда приходят заявки с сайта: email и Telegram-бот."
        >
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 md:p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label={
                  <span className="flex w-full items-center justify-between gap-3">
                    <span>Email администратора</span>
                    <span className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
                      Отправка
                      <Switch
                        checked={content.siteSettings.leadsEmailEnabled}
                        onCheckedChange={(checked) => updateSiteSettings("leadsEmailEnabled", checked)}
                        disabled={disabled}
                        aria-label="Отправка заявок на email"
                      />
                    </span>
                  </span>
                }
              >
                <input
                  disabled={disabled}
                  type="email"
                  value={content.siteSettings.leadsEmail}
                  onChange={(e) => updateSiteSettings("leadsEmail", e.target.value)}
                  placeholder="admin@pkmotors.com"
                  className={inputClass}
                />
              </Field>
              <Field
                label={
                  <span className="flex w-full items-center justify-between gap-3">
                    <span>Telegram chat_id (необязательно)</span>
                    <span className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
                      Отправка
                      <Switch
                        checked={content.siteSettings.leadsTelegramEnabled}
                        onCheckedChange={(checked) => updateSiteSettings("leadsTelegramEnabled", checked)}
                        disabled={disabled}
                        aria-label="Отправка заявок в Telegram"
                      />
                    </span>
                  </span>
                }
              >
                <input
                  disabled={disabled}
                  type="text"
                  value={content.siteSettings.leadsTelegram}
                  onChange={(e) => updateSiteSettings("leadsTelegram", e.target.value)}
                  placeholder="пусто = личка с ботом; или @channel / -100…"
                  className={inputClass}
                />
              </Field>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Токен бота задаётся в <code className="text-xs">api/config.php</code> (
              <code className="text-xs">telegram_bot_token</code> от @BotFather) — не в CMS. Откройте бота в
              Telegram и нажмите «Start» (/start), чтобы заявки приходили в личку. Chat_id нужен только для
              группы/канала или если автоопределение не сработало. Локально:{" "}
              <code className="text-xs">TELEGRAM_BOT_TOKEN</code> в <code className="text-xs">.env.local</code>.
              Переключатели «Отправка» включают канал; заявка с формы всё равно сохраняется.
            </p>
          </div>
        </ContentEditorGroup>

        <ContentEditorGroup title="Чат на сайте" description="Плавающий виджет в правом нижнем углу.">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 md:p-5">
            <div>
              <p className="text-sm font-semibold">Виджет чата</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Кнопка «Написать менеджеру» и окно быстрых вопросов. Заявки из чата уходят туда же, что и с форм.
              </p>
            </div>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className="text-xs font-normal text-muted-foreground">На сайте</span>
              <Switch
                checked={content.siteSettings.chatEnabled}
                onCheckedChange={(checked) => updateSiteSettings("chatEnabled", checked)}
                disabled={disabled}
                aria-label="Показывать виджет чата на сайте"
              />
            </span>
          </div>
        </ContentEditorGroup>

        <ContentEditorGroup
          title="Контакты"
          description="Телефон, мессенджеры, email и тексты контактной формы."
        >
          <EditorSpoiler title="Контакты на сайте">
            <p className="text-sm text-muted-foreground">
              Используются в шапке (под номером телефона — строка Telegram), блоке «Контакты» и подвале. Ссылки Telegram и WhatsApp открываются в новой вкладке.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Телефон (текст)">
                <input disabled={disabled} value={content.siteSettings.phone} onChange={(e) => updateSiteSettings("phone", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Телефон (ссылка)">
                <input disabled={disabled} value={content.siteSettings.phoneHref} onChange={(e) => updateSiteSettings("phoneHref", e.target.value)} placeholder="tel:+77000000000" className={inputClass} />
              </Field>
              <Field label="WhatsApp (текст)">
                <input disabled={disabled} value={content.siteSettings.whatsappLabel} onChange={(e) => updateSiteSettings("whatsappLabel", e.target.value)} className={inputClass} />
              </Field>
              <Field label="WhatsApp (ссылка)">
                <input disabled={disabled} value={content.siteSettings.whatsappHref} onChange={(e) => updateSiteSettings("whatsappHref", e.target.value)} placeholder="https://wa.me/77000000000" className={inputClass} />
              </Field>
              <Field label="Email (на сайте)">
                <input disabled={disabled} type="email" value={content.siteSettings.email} onChange={(e) => updateSiteSettings("email", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Telegram (ник, как на сайте)">
                <input disabled={disabled} value={content.siteSettings.telegram} onChange={(e) => updateSiteSettings("telegram", e.target.value)} placeholder="@username" className={inputClass} />
              </Field>
              <Field label="Telegram (полная ссылка, необязательно)">
                <input disabled={disabled} value={content.siteSettings.telegramHref} onChange={(e) => updateSiteSettings("telegramHref", e.target.value)} placeholder="https://t.me/username — пусто: из ника" className={inputClass} />
              </Field>
              <Field label="Адрес">
                <input disabled={disabled} value={content.siteSettings.address} onChange={(e) => updateSiteSettings("address", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Секция «Контакты» на главной">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Подпись строки «Телефон»">
                <input disabled={disabled} value={content.contacts.infoPhoneTitle} onChange={(e) => updateContacts("infoPhoneTitle", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Подпись строки «WhatsApp»">
                <input disabled={disabled} value={content.contacts.infoWhatsappTitle} onChange={(e) => updateContacts("infoWhatsappTitle", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Подпись строки «Telegram»">
                <input disabled={disabled} value={content.contacts.infoTelegramTitle} onChange={(e) => updateContacts("infoTelegramTitle", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Подпись строки «Email»">
                <input disabled={disabled} value={content.contacts.infoEmailTitle} onChange={(e) => updateContacts("infoEmailTitle", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Метка секции">
                <input disabled={disabled} value={content.contacts.kicker} onChange={(e) => updateContacts("kicker", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Заголовок">
                <textarea disabled={disabled} value={content.contacts.heading} onChange={(e) => updateContacts("heading", e.target.value)} className={textareaClass} />
              </Field>
              <Field label="Описание">
                <textarea disabled={disabled} value={content.contacts.intro} onChange={(e) => updateContacts("intro", e.target.value)} className={textareaClass} />
              </Field>
              <Field label="Офис">
                <input disabled={disabled} value={content.contacts.office} onChange={(e) => updateContacts("office", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Подпись офиса">
                <input disabled={disabled} value={content.contacts.officeLabel} onChange={(e) => updateContacts("officeLabel", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Часы работы">
                <input disabled={disabled} value={content.contacts.hours} onChange={(e) => updateContacts("hours", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Подпись часов">
                <input disabled={disabled} value={content.contacts.hoursLabel} onChange={(e) => updateContacts("hoursLabel", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Кнопка формы">
                <input disabled={disabled} value={content.contacts.submitLabel} onChange={(e) => updateContacts("submitLabel", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Текст после отправки">
                <input disabled={disabled} value={content.contacts.successTitle} onChange={(e) => updateContacts("successTitle", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Описание после отправки">
                <textarea disabled={disabled} value={content.contacts.successText} onChange={(e) => updateContacts("successText", e.target.value)} className={textareaClass} />
              </Field>
              <Field label="Поле страны">
                <input disabled={disabled} value={content.contacts.countryLabel} onChange={(e) => updateContacts("countryLabel", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Placeholder страны">
                <input disabled={disabled} value={content.contacts.countryPlaceholder} onChange={(e) => updateContacts("countryPlaceholder", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Поле бюджета">
                <input disabled={disabled} value={content.contacts.budgetLabel} onChange={(e) => updateContacts("budgetLabel", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Placeholder бюджета">
                <input disabled={disabled} value={content.contacts.budgetPlaceholder} onChange={(e) => updateContacts("budgetPlaceholder", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Поле комментария">
                <input disabled={disabled} value={content.contacts.commentLabel} onChange={(e) => updateContacts("commentLabel", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </EditorSpoiler>
        </ContentEditorGroup>

        <ContentEditorGroup
          title="Сайт / информация"
          description="Бренд, первый экран, навигация, подвал и страницы регионов."
        >
          <EditorSpoiler title="Бренд">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Название бренда">
                <input disabled={disabled} value={content.siteSettings.brandName} onChange={(e) => updateSiteSettings("brandName", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Подпись под названием">
                <input disabled={disabled} value={content.siteSettings.brandTagline} onChange={(e) => updateSiteSettings("brandTagline", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Первый экран">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Фоновая картинка">
                <input disabled={disabled} value={content.hero.image} onChange={(e) => updateHero("image", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Метка">
                <input disabled={disabled} value={content.hero.eyebrow} onChange={(e) => updateHero("eyebrow", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Alt изображения">
                <input disabled={disabled} value={content.hero.imageAlt} onChange={(e) => updateHero("imageAlt", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Заголовок">
                <textarea disabled={disabled} value={content.hero.headline} onChange={(e) => updateHero("headline", e.target.value)} className={textareaClass} />
              </Field>
              <Field label="Описание">
                <textarea disabled={disabled} value={content.hero.subhead} onChange={(e) => updateHero("subhead", e.target.value)} className={textareaClass} />
              </Field>
              <Field label="Основная кнопка">
                <input disabled={disabled} value={content.hero.primaryCta.label} onChange={(e) => onUpdate((current) => ({ ...current, hero: { ...current.hero, primaryCta: { ...current.hero.primaryCta, label: e.target.value } } }))} className={inputClass} />
              </Field>
              <Field label="Ссылка основной кнопки">
                <input disabled={disabled} value={content.hero.primaryCta.href} onChange={(e) => onUpdate((current) => ({ ...current, hero: { ...current.hero, primaryCta: { ...current.hero.primaryCta, href: e.target.value } } }))} className={inputClass} />
              </Field>
              <Field label="Вторичная кнопка">
                <input disabled={disabled} value={content.hero.secondaryCta.label} onChange={(e) => onUpdate((current) => ({ ...current, hero: { ...current.hero, secondaryCta: { ...current.hero.secondaryCta, label: e.target.value } } }))} className={inputClass} />
              </Field>
              <Field label="Ссылка вторичной кнопки">
                <input disabled={disabled} value={content.hero.secondaryCta.href} onChange={(e) => onUpdate((current) => ({ ...current, hero: { ...current.hero, secondaryCta: { ...current.hero.secondaryCta, href: e.target.value } } }))} className={inputClass} />
              </Field>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Навигация и CTA">
            <div className="grid gap-3">
              {content.navigation.map((item) => (
                <div key={item.id} className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-[1fr,1fr,auto]">
                  <input disabled={disabled} value={item.label} onChange={(e) => onUpdate((current) => ({ ...current, navigation: current.navigation.map((nav) => nav.id === item.id ? { ...nav, label: e.target.value } : nav) }))} className={inputClass} />
                  <input disabled={disabled} value={item.href} onChange={(e) => onUpdate((current) => ({ ...current, navigation: current.navigation.map((nav) => nav.id === item.id ? { ...nav, href: e.target.value } : nav) }))} className={inputClass} />
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input disabled={disabled} type="checkbox" checked={item.visible} onChange={(e) => onUpdate((current) => ({ ...current, navigation: current.navigation.map((nav) => nav.id === item.id ? { ...nav, visible: e.target.checked } : nav) }))} />
                    Видно
                  </label>
                </div>
              ))}
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Футер">
            <div className="grid gap-4">
              <Field label="Вводный текст в подвале">
                <textarea disabled={disabled} value={content.siteSettings.footerIntro} onChange={(e) => updateSiteSettings("footerIntro", e.target.value)} className={textareaClass} />
              </Field>
              <Field label="Юридические реквизиты (подвал)">
                <textarea
                  disabled={disabled}
                  value={content.siteSettings.footerLegalRequisites}
                  onChange={(e) => updateSiteSettings("footerLegalRequisites", e.target.value)}
                  placeholder="ООО «…» — УНП …; юр. адрес: …"
                  className={`${textareaClass} min-h-[120px]`}
                />
                <p className="mt-2 text-xs text-muted-foreground">Показывается над строкой ©. Пустое поле скрывает блок. Переносы строк сохраняются.</p>
              </Field>
              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="mb-3 text-sm font-semibold">Ссылки в нижней полосе</div>
                <div className="space-y-3">
                  {content.siteSettings.legalLinks.map((item) => (
                    <div key={item.id} className="grid gap-3 rounded-xl border border-border/80 p-3 md:grid-cols-[1fr,1fr,auto] md:items-center">
                      <input
                        disabled={disabled}
                        value={item.label}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            siteSettings: {
                              ...current.siteSettings,
                              legalLinks: current.siteSettings.legalLinks.map((l) => (l.id === item.id ? { ...l, label: e.target.value } : l)),
                            },
                          }))
                        }
                        className={inputClass}
                      />
                      <input
                        disabled={disabled}
                        value={item.href}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            siteSettings: {
                              ...current.siteSettings,
                              legalLinks: current.siteSettings.legalLinks.map((l) => (l.id === item.id ? { ...l, href: e.target.value } : l)),
                            },
                          }))
                        }
                        placeholder="https://…"
                        className={inputClass}
                      />
                      <label className="flex items-center gap-2 text-sm font-medium">
                        <input
                          disabled={disabled}
                          type="checkbox"
                          checked={item.visible}
                          onChange={(e) =>
                            onUpdate((current) => ({
                              ...current,
                              siteSettings: {
                                ...current.siteSettings,
                                legalLinks: current.siteSettings.legalLinks.map((l) => (l.id === item.id ? { ...l, visible: e.target.checked } : l)),
                              },
                            }))
                          }
                        />
                        Показывать
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Регионы">
            <div className="space-y-4">
              {content.countries.map((region) => (
                <div key={region.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{region.name}</div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Название">
                      <input disabled={disabled} value={region.name} onChange={(e) => onUpdate((current) => ({ ...current, countries: current.countries.map((item) => item.id === region.id ? { ...item, name: e.target.value } : item) }))} className={inputClass} />
                    </Field>
                    <Field label="Флаг">
                      <input disabled={disabled} value={region.flag} onChange={(e) => onUpdate((current) => ({ ...current, countries: current.countries.map((item) => item.id === region.id ? { ...item, flag: e.target.value } : item) }))} className={inputClass} />
                    </Field>
                    <Field label="Описание (шапка)">
                      <textarea disabled={disabled} value={region.description} onChange={(e) => onUpdate((current) => ({ ...current, countries: current.countries.map((item) => item.id === region.id ? { ...item, description: e.target.value } : item) }))} className={textareaClass} />
                    </Field>
                    <Field label="Текст блока «Каталог по этой стране»">
                      <textarea
                        disabled={disabled}
                        value={region.catalogIntro ?? ""}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            countries: current.countries.map((item) =>
                              item.id === region.id ? { ...item, catalogIntro: e.target.value } : item,
                            ),
                          }))
                        }
                        className={textareaClass}
                      />
                    </Field>
                    <Field label="Зачем этот рынок (вводный абзац)">
                      <textarea
                        disabled={disabled}
                        value={region.benefitsIntro ?? ""}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            countries: current.countries.map((item) => (item.id === region.id ? { ...item, benefitsIntro: e.target.value } : item)),
                          }))
                        }
                        className={textareaClass}
                      />
                    </Field>
                    <Field label="Бенефиты (каждая строка: заголовок | текст)">
                      <textarea
                        disabled={disabled}
                        value={serializeRegionBenefits(region.benefits ?? [])}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            countries: current.countries.map((item) => (item.id === region.id ? { ...item, benefits: parseRegionBenefits(e.target.value) } : item)),
                          }))
                        }
                        className={textareaClass}
                      />
                    </Field>
                    <Field label="Бренды через запятую">
                      <textarea disabled={disabled} value={region.brands.join(", ")} onChange={(e) => onUpdate((current) => ({ ...current, countries: current.countries.map((item) => item.id === region.id ? { ...item, brands: e.target.value.split(",").map((brand) => brand.trim()).filter(Boolean) } : item) }))} className={textareaClass} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm font-semibold md:col-span-2">
                      <input
                        disabled={disabled}
                        type="checkbox"
                        checked={region.calculatorEnabled ?? true}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            countries: current.countries.map((item) =>
                              item.id === region.id ? { ...item, calculatorEnabled: e.target.checked } : item,
                            ),
                          }))
                        }
                      />
                      Доступна в калькуляторе (страна покупки)
                    </label>
                    <Field label="Валюта по умолчанию в калькуляторе">
                      <select
                        disabled={disabled}
                        value={region.calculatorDefaultCurrency ?? "USD"}
                        onChange={(e) =>
                          onUpdate((current) => ({
                            ...current,
                            countries: current.countries.map((item) =>
                              item.id === region.id
                                ? { ...item, calculatorDefaultCurrency: e.target.value as typeof region.calculatorDefaultCurrency }
                                : item,
                            ),
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="KRW">KRW</option>
                        <option value="CNY">CNY</option>
                      </select>
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </EditorSpoiler>
        </ContentEditorGroup>

        <ContentEditorGroup
          title="Калькулятор"
          description="Таможня и утилизсбор — глобально. Доставка, комиссия за перевод и доп. услуги — отдельно по стране покупки."
        >
          <EditorSpoiler title="Курсы валют">
            <p className="mb-4 text-sm text-muted-foreground">
              Калькулятор подтягивает актуальные курсы с open.er-api.com (без API-ключа). Обновление — раз в час и при
              возврате на вкладку.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {CALCULATOR_CURRENCIES.map((currency) => (
                <div key={currency} className="rounded-xl border border-border/80 bg-secondary/20 px-3 py-2">
                  <div className="text-xs text-muted-foreground">1 {currency} =</div>
                  <div className="font-mono text-sm">
                    {formatUsdRate(exchangeRates.usdRates[currency])} USD
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {exchangeRates.source === "live" && exchangeRates.date
                ? `Последнее обновление: ${exchangeRates.date}.`
                : "Сейчас используются резервные курсы — API недоступен."}
            </p>
          </EditorSpoiler>

          <EditorSpoiler title="Таможня (РБ, физлица)">
            <p className="mb-4 text-sm text-muted-foreground">
              Пошлина для легковых M1/8703 считается по ставкам Республики Беларусь — одинаково для авто из любой страны
              покупки. Таблицы до 3 лет / 3–5 лет / более 5 лет зашиты в код калькулятора по действующим ставкам.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Множитель таможни при льготе (0.5 = платите 50%)">
                <input
                  disabled={disabled}
                  type="number"
                  step={0.05}
                  min={0}
                  max={1}
                  value={globalCalc.preferentialCustomsMultiplier}
                  onChange={(e) =>
                    updateGlobalCalculator("preferentialCustomsMultiplier", Number.parseFloat(e.target.value) || 0)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Курс EUR → USD (1 EUR = X USD)">
                <div className="rounded-xl border border-border bg-secondary/30 px-3 py-2 font-mono text-sm">
                  {formatUsdRate(exchangeRates.eurUsdRate)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {exchangeRates.source === "live" && exchangeRates.date
                    ? `Автоматически с open.er-api.com, обновлено ${exchangeRates.date}.`
                    : "Резервный курс — API временно недоступен."}
                </p>
              </Field>
              <Field label="Электромобиль: % от таможенной стоимости">
                <input
                  disabled={disabled}
                  type="number"
                  step={0.1}
                  min={0}
                  max={100}
                  value={globalCalc.electricPercentRate * 100}
                  onChange={(e) =>
                    updateGlobalCalculator("electricPercentRate", (Number.parseFloat(e.target.value) || 0) / 100)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Электромобиль: минимум EUR/см³">
                <input
                  disabled={disabled}
                  type="number"
                  step={0.1}
                  min={0}
                  value={globalCalc.electricMinRatePerCm3}
                  onChange={(e) =>
                    updateGlobalCalculator("electricMinRatePerCm3", Number.parseFloat(e.target.value) || 0)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Текст чекбокса льготной растаможки">
                <textarea
                  disabled={disabled}
                  value={globalCalc.preferentialCustomsLabel}
                  onChange={(e) => updateGlobalCalculator("preferentialCustomsLabel", e.target.value)}
                  className={textareaClass}
                />
              </Field>
              <Field label="Предупреждение для электромобилей">
                <textarea
                  disabled={disabled}
                  value={globalCalc.electricWarning}
                  onChange={(e) => updateGlobalCalculator("electricWarning", e.target.value)}
                  className={textareaClass}
                />
              </Field>
              <Field label="Подсказка для гибридов">
                <textarea
                  disabled={disabled}
                  value={globalCalc.hybridWarning}
                  onChange={(e) => updateGlobalCalculator("hybridWarning", e.target.value)}
                  className={textareaClass}
                />
              </Field>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Утилизационный сбор (РБ)">
            <p className="mb-4 text-sm text-muted-foreground">
              Фиксированные ставки для физлиц (M1, личное пользование). Для юрлиц/ИП на сайте показывается режим «по запросу».
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Физлицо: до 3 лет включительно, BYN">
                <input
                  disabled={disabled}
                  type="number"
                  step={0.01}
                  min={0}
                  value={globalCalc.utilFeeIndividualUpTo3YearsByn}
                  onChange={(e) =>
                    updateGlobalCalculator("utilFeeIndividualUpTo3YearsByn", Number.parseFloat(e.target.value) || 0)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Физлицо: более 3 лет, BYN">
                <input
                  disabled={disabled}
                  type="number"
                  step={0.01}
                  min={0}
                  value={globalCalc.utilFeeIndividualOver3YearsByn}
                  onChange={(e) =>
                    updateGlobalCalculator("utilFeeIndividualOver3YearsByn", Number.parseFloat(e.target.value) || 0)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Курс BYN → USD (1 BYN = X USD)">
                <div className="rounded-xl border border-border bg-secondary/30 px-3 py-2 font-mono text-sm">
                  {formatUsdRate(exchangeRates.bynUsdRate)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {exchangeRates.source === "live" && exchangeRates.date
                    ? `Автоматически с open.er-api.com, обновлено ${exchangeRates.date}.`
                    : "Резервный курс — API временно недоступен."}
                </p>
              </Field>
              <Field label="Сообщение для юрлиц/ИП">
                <textarea
                  disabled={disabled}
                  value={globalCalc.utilFeeLegalEntityMessage}
                  onChange={(e) => updateGlobalCalculator("utilFeeLegalEntityMessage", e.target.value)}
                  className={textareaClass}
                />
              </Field>
              <Field label="Предупреждение о документах">
                <textarea
                  disabled={disabled}
                  value={globalCalc.utilFeeDocumentsWarning}
                  onChange={(e) => updateGlobalCalculator("utilFeeDocumentsWarning", e.target.value)}
                  className={textareaClass}
                />
              </Field>
            </div>
          </EditorSpoiler>

          <div className="flex flex-wrap gap-2">
            {content.countries.map((region) => (
              <Button
                key={region.id}
                type="button"
                size="sm"
                variant={calculatorCountryId === region.id ? "default" : "secondary"}
                disabled={disabled}
                onClick={() => setCalculatorCountryId(region.id)}
                className="rounded-full"
              >
                {region.flag} {COUNTRY_ID_TO_LABEL[region.id]}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Сейчас редактируете: <span className="font-semibold text-foreground">{calculatorCountry.name}</span>
          </p>

          <EditorSpoiler title="Доставка и комиссия">
            <p className="mb-4 text-sm text-muted-foreground">
              Параметры логистики и перевода для выбранной страны покупки. Все автомобили доставляются в Республику
              Беларусь.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Процент за перевод, %">
                <input
                  disabled={disabled}
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={Math.round(calcCountrySettings.transferPercent * 1000) / 10}
                  onChange={(e) =>
                    patchCalculatorCountry(calculatorCountryId, (settings) => ({
                      ...settings,
                      transferPercent: Math.max(0, (Number.parseFloat(e.target.value) || 0) / 100),
                    }))
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Фиксированная часть комиссии, USD">
                <input
                  disabled={disabled}
                  type="number"
                  min={0}
                  step={10}
                  value={calcCountrySettings.transferFixedUsd}
                  onChange={(e) =>
                    patchCalculatorCountry(calculatorCountryId, (settings) => ({
                      ...settings,
                      transferFixedUsd: Math.max(0, Number.parseInt(e.target.value, 10) || 0),
                    }))
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Доставка в Беларусь, USD">
                <input
                  disabled={disabled}
                  type="number"
                  min={0}
                  step={50}
                  value={calcCountrySettings.deliveryUsd}
                  onChange={(e) =>
                    patchCalculatorCountry(calculatorCountryId, (settings) => ({
                      ...settings,
                      deliveryUsd: Math.max(0, Number.parseInt(e.target.value, 10) || 0),
                    }))
                  }
                  className={inputClass}
                />
              </Field>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Дополнительные услуги">
            <p className="mb-4 text-sm text-muted-foreground">
              Услуги, которые клиент выбирает чекбоксами в калькуляторе. «Подбор автомобиля» — здесь, не в базовом
              расчёте.
            </p>
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold">Услуги в калькуляторе</span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  onClick={() =>
                    patchCalculatorCountry(calculatorCountryId, (settings) => {
                      const max = Math.max(0, ...settings.addons.map((item) => item.sortOrder));
                      return {
                        ...settings,
                        addons: [
                          ...settings.addons,
                          {
                            id: `addon-${Date.now()}`,
                            label: "Новая услуга",
                            priceUsd: 100,
                            enabled: true,
                            sortOrder: max + 1,
                          },
                        ],
                      };
                    })
                  }
                >
                  Добавить услугу
                </Button>
              </div>
              <div className="space-y-4">
                {[...calcCountrySettings.addons]
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((addon) => (
                    <div key={addon.id} className="rounded-xl border border-border/80 p-4">
                      <Field label="Название">
                        <input
                          disabled={disabled}
                          value={addon.label}
                          onChange={(e) =>
                            patchCalculatorCountry(calculatorCountryId, (settings) => ({
                              ...settings,
                              addons: settings.addons.map((item) =>
                                item.id === addon.id ? { ...item, label: e.target.value } : item,
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </Field>
                      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-5 lg:items-end">
                        <Field label="Id">
                          <CalculatorAddonIdField
                            addonId={addon.id}
                            disabled={disabled}
                            onCommit={handleCalculatorAddonIdChange}
                          />
                        </Field>
                        <Field label="Стоимость, USD">
                          <input
                            disabled={disabled}
                            type="number"
                            min={0}
                            step={10}
                            value={addon.priceUsd}
                            onChange={(e) =>
                              patchCalculatorCountry(calculatorCountryId, (settings) => ({
                                ...settings,
                                addons: settings.addons.map((item) =>
                                  item.id === addon.id
                                    ? { ...item, priceUsd: Number.parseInt(e.target.value, 10) || 0 }
                                    : item,
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </Field>
                        <Field label="Порядок">
                          <input
                            disabled={disabled}
                            type="number"
                            value={addon.sortOrder}
                            onChange={(e) =>
                              patchCalculatorCountry(calculatorCountryId, (settings) => ({
                                ...settings,
                                addons: settings.addons.map((item) =>
                                  item.id === addon.id
                                    ? { ...item, sortOrder: Number.parseInt(e.target.value, 10) || 0 }
                                    : item,
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </Field>
                        <Field
                          label={
                            <span className="flex items-center justify-between gap-3">
                              <span>На сайте</span>
                              <Switch
                                checked={addon.enabled}
                                onCheckedChange={(checked) =>
                                  patchCalculatorCountry(calculatorCountryId, (settings) => ({
                                    ...settings,
                                    addons: settings.addons.map((item) =>
                                      item.id === addon.id ? { ...item, enabled: checked } : item,
                                    ),
                                  }))
                                }
                                disabled={disabled}
                                aria-label={`Показывать услугу ${addon.label}`}
                              />
                            </span>
                          }
                        >
                          <p className="text-xs font-normal text-muted-foreground">
                            {addon.enabled ? "Услуга видна в калькуляторе" : "Скрыта на сайте"}
                          </p>
                        </Field>
                        <div className="flex items-end lg:justify-end">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={disabled}
                            onClick={() =>
                              patchCalculatorCountry(calculatorCountryId, (settings) => ({
                                ...settings,
                                addons: settings.addons.filter((item) => item.id !== addon.id),
                              }))
                            }
                          >
                            Удалить
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </EditorSpoiler>
        </ContentEditorGroup>
      </div>

      {dirty ? (
        <div className="sticky bottom-4 z-20 mt-6 flex justify-end">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card/95 p-3 shadow-elevated backdrop-blur">
            <span className="px-2 text-sm text-muted-foreground">Несохранённых изменений: {changes.length}</span>
            <Button type="button" variant="secondary" disabled={disabled || saving} onClick={handleDiscard}>
              Отменить
            </Button>
            <Button type="button" disabled={disabled || saving} onClick={handleOpenSaveConfirm}>
              Сохранить
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog open={confirmOpen} onOpenChange={(open) => !saving && setConfirmOpen(open)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden sm:rounded-3xl">
          <DialogHeader>
            <DialogTitle>Подтвердите сохранение</DialogTitle>
            <DialogDescription>
              Ниже список изменений контента сайта. После подтверждения они будут записаны в CMS.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[50vh] space-y-3 overflow-y-auto pr-1">
            {changes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Изменений не найдено.</p>
            ) : (
              changes.map((change) => (
                <div key={change.path} className="rounded-2xl border border-border bg-background p-3">
                  <div className="text-sm font-semibold text-foreground">{change.label}</div>
                  <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-secondary/70 p-2">
                      <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Было</div>
                      <div className="whitespace-pre-wrap break-words text-muted-foreground">{change.before}</div>
                    </div>
                    <div className="rounded-xl border border-accent/30 bg-accent/10 p-2">
                      <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">Стало</div>
                      <div className="whitespace-pre-wrap break-words text-foreground">{change.after}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="secondary" disabled={saving} onClick={() => setConfirmOpen(false)}>
              Назад
            </Button>
            <Button type="button" disabled={saving || changes.length === 0} onClick={() => void handleConfirmSave()}>
              {saving ? "Сохранение…" : "Подтвердить и сохранить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Field = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <label className="block space-y-2 text-sm font-semibold">
    {typeof label === "string" ? <span>{label}</span> : label}
    {children}
  </label>
);

const AdminCarListCard = ({ car, onClick }: { car: CarListing; onClick: () => void }) => {
  const preview = getCarPreviewImage(car);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex gap-3 rounded-2xl border border-border p-3 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-accent/40 hover:bg-secondary/60 active:scale-[0.99]",
        car.featured && "border-accent/60 bg-accent/5 ring-1 ring-accent/25",
      )}
    >
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted">
        {preview ? (
          <img src={preview} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center text-[10px] leading-tight text-muted-foreground">
            Нет фото
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{car.title || "Без названия"}</div>
        <div className="mt-1 text-sm text-muted-foreground">
          {car.year ? `${car.year} · ` : ""}${car.turnkey ? `$${car.turnkey.toLocaleString()}` : "—"}
          {car.drive ? ` · ${car.drive}` : ""}
        </div>
        {car.featured ? <div className="mt-1 text-xs font-semibold text-accent">Выделено на сайте</div> : null}
        {car.booked ? <div className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-400">Забронировано</div> : null}
      </div>
    </button>
  );
};

export default Admin;
