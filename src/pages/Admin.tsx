import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { AnimatedLink } from "@/components/site/AnimatedLink";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { uploadCmsImage } from "@/lib/cms/supabase";
import { useCms } from "@/lib/cms/useCms";
import { type CarCondition, type CarCountry, type CarListing, type CmsRole, type CreateCmsUserInput, type EngineType, type RegionBenefit } from "@/lib/cms/types";

const countries: CarCountry[] = ["Корея", "Китай", "США", "Европа", "ОАЭ"];
const engines: EngineType[] = ["Бензин", "Дизель", "Гибрид", "Электро"];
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

const createCar = (sortOrder: number, prefix = "car"): CarListing => ({
  id: `${prefix}-${Date.now()}`,
  title: "Новый автомобиль",
  year: new Date().getFullYear(),
  country: "Корея",
  flag: countryFlags.Корея,
  priceAbroad: 20000,
  turnkey: 28000,
  mileage: 0,
  engine: "Бензин",
  condition: "С пробегом",
  image: "",
  images: [],
  delivery: "30-45 дней",
  published: true,
  featured: false,
  sortOrder,
});

const getCarPhotos = (car: CarListing) => Array.from(new Set([car.image, ...(car.images ?? [])].map((image) => image.trim()).filter(Boolean)));

const Admin = () => {
  const { content, users, currentUser, role, canEdit, canAdmin, isAuthenticated, login, logout, createUser, deleteUser, updateContent } = useCms();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"cars" | "inventory" | "content" | "accounts">("cars");
  const [selectedCarId, setSelectedCarId] = useState(content.cars[0]?.id ?? "");
  const [selectedInventoryCarId, setSelectedInventoryCarId] = useState(content.inventoryCars[0]?.id ?? "");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [inventoryPhotoPreview, setInventoryPhotoPreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingInventoryPhoto, setUploadingInventoryPhoto] = useState(false);
  const [accountForm, setAccountForm] = useState<CreateCmsUserInput>({ name: "", username: "", password: "", role: "editor" });
  const sortedCars = useMemo(() => [...content.cars].sort((a, b) => a.sortOrder - b.sortOrder), [content.cars]);
  const sortedInventoryCars = useMemo(() => [...content.inventoryCars].sort((a, b) => a.sortOrder - b.sortOrder), [content.inventoryCars]);
  const selectedCar = sortedCars.find((car) => car.id === selectedCarId) ?? sortedCars[0];
  const selectedInventoryCar = sortedInventoryCars.find((car) => car.id === selectedInventoryCarId) ?? sortedInventoryCars[0];

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await login(loginUsername, loginPassword);
    if (!ok) {
      toast({ title: "Вход не выполнен", description: "Проверьте логин и пароль.", variant: "destructive" });
      return;
    }
    toast({ title: "Вход выполнен", description: "Добро пожаловать в CMS." });
    setLoginPassword("");
  };

  const handleUpdateCar = <K extends keyof CarListing>(field: K, value: CarListing[K]) => {
    if (!canEdit || !selectedCar) return;
    updateContent((current) => ({ ...current, cars: current.cars.map((car) => (car.id === selectedCar.id ? { ...car, [field]: value } : car)) }));
  };

  const handleUpdateInventoryCar = <K extends keyof CarListing>(field: K, value: CarListing[K]) => {
    if (!canEdit || !selectedInventoryCar) return;
    updateContent((current) => ({
      ...current,
      inventoryCars: current.inventoryCars.map((car) => (car.id === selectedInventoryCar.id ? { ...car, [field]: value } : car)),
    }));
  };

  const handleUploadCarPhotos = async (files: File[]) => {
    if (!selectedCar) return;
    if (files.length === 0) return;
    const carId = selectedCar.id;
    setPhotoPreview(URL.createObjectURL(files[0]));
    setUploadingPhoto(true);
    try {
      const urls = await Promise.all(files.map((file) => uploadCmsImage(file)));
      updateContent((current) => ({
        ...current,
        cars: current.cars.map((car) => {
          if (car.id !== carId) return car;
          const images = Array.from(new Set([...getCarPhotos(car), ...urls]));
          return { ...car, image: car.image || images[0] || "", images };
        }),
      }));
      setPhotoPreview(urls[0]);
      toast({ title: "Фото загружены", description: `Добавлено фото: ${urls.length}.` });
    } catch (error: unknown) {
      const description =
        error && typeof error === "object" && "message" in error && typeof (error as { message: unknown }).message === "string"
          ? (error as { message: string }).message
          : "Убедитесь, что в проекте есть публичный bucket «cms-images», применены миграции Storage и тип файла JPEG/PNG/WebP/HEIC.";
      toast({ title: "Фото не загружено", description, variant: "destructive" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUploadInventoryPhotos = async (files: File[]) => {
    if (!selectedInventoryCar) return;
    if (files.length === 0) return;
    const carId = selectedInventoryCar.id;
    setInventoryPhotoPreview(URL.createObjectURL(files[0]));
    setUploadingInventoryPhoto(true);
    try {
      const urls = await Promise.all(files.map((file) => uploadCmsImage(file)));
      updateContent((current) => ({
        ...current,
        inventoryCars: current.inventoryCars.map((car) => {
          if (car.id !== carId) return car;
          const images = Array.from(new Set([...getCarPhotos(car), ...urls]));
          return { ...car, image: car.image || images[0] || "", images };
        }),
      }));
      setInventoryPhotoPreview(urls[0]);
      toast({ title: "Фото загружены", description: `Добавлено фото: ${urls.length}.` });
    } catch (error: unknown) {
      const description =
        error && typeof error === "object" && "message" in error && typeof (error as { message: unknown }).message === "string"
          ? (error as { message: string }).message
          : "Убедитесь, что в проекте есть публичный bucket «cms-images», применены миграции Storage и тип файла JPEG/PNG/WebP/HEIC.";
      toast({ title: "Фото не загружено", description, variant: "destructive" });
    } finally {
      setUploadingInventoryPhoto(false);
    }
  };

  const handleDeleteCarPhoto = (url: string) => {
    if (!selectedCar) return;
    const carId = selectedCar.id;
    updateContent((current) => ({
      ...current,
      cars: current.cars.map((car) => {
        if (car.id !== carId) return car;
        const images = getCarPhotos(car).filter((photo) => photo !== url);
        return { ...car, image: car.image === url ? images[0] ?? "" : car.image, images };
      }),
    }));
    setPhotoPreview((current) => (current === url ? "" : current));
  };

  const handleDeleteInventoryPhoto = (url: string) => {
    if (!selectedInventoryCar) return;
    const carId = selectedInventoryCar.id;
    updateContent((current) => ({
      ...current,
      inventoryCars: current.inventoryCars.map((car) => {
        if (car.id !== carId) return car;
        const images = getCarPhotos(car).filter((photo) => photo !== url);
        return { ...car, image: car.image === url ? images[0] ?? "" : car.image, images };
      }),
    }));
    setInventoryPhotoPreview((current) => (current === url ? "" : current));
  };

  const handleCreateAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await createUser(accountForm);
      setAccountForm({ name: "", username: "", password: "", role: "editor" });
    } catch (error) {
      toast({ title: "Не удалось создать учетку", description: error instanceof Error ? error.message : "Проверьте данные.", variant: "destructive" });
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
      <div className="mx-auto max-w-7xl">
        <header className="rounded-3xl border border-border bg-card p-6 shadow-card">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.28em] text-accent">Local CMS</p>
              <h1 className="mt-3 text-3xl font-bold lg:text-5xl">PK Motors CMS</h1>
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

        <div className="mt-6 grid gap-6 lg:grid-cols-[240px,1fr]">
          <aside className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            {(["cars", "inventory", "content", "accounts"] as const).map((tab) => (
              <button key={tab} disabled={(tab === "content" || tab === "accounts") && !canAdmin} onClick={() => setActiveTab(tab)} className={`mb-2 w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold ${activeTab === tab ? "bg-primary text-primary-foreground" : "hover:bg-secondary disabled:opacity-40"}`}>
                {tab === "cars" ? "Примеры авто" : tab === "inventory" ? "Авто в наличии" : tab === "content" ? "Контент сайта" : "Учетки"}
              </button>
            ))}
          </aside>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-card lg:p-8">
            {activeTab === "cars" && selectedCar && (
              <div>
                <div className="mb-5 flex justify-between gap-3"><h2 className="text-2xl font-bold">Примеры авто</h2><Button disabled={!canEdit} onClick={() => updateContent((c) => ({ ...c, cars: [...c.cars, createCar(c.cars.length + 1)] }))}>Добавить авто</Button></div>
                <div className="grid gap-6 xl:grid-cols-[320px,1fr]">
                  <div className="space-y-5">
                    {countries.map((country) => (
                      <div key={country}><h3 className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{country}</h3>
                        {sortedCars.filter((car) => car.country === country).map((car) => (
                          <button key={car.id} onClick={() => { setSelectedCarId(car.id); setPhotoPreview(""); }} className={`mb-2 w-full rounded-2xl border p-4 text-left ${selectedCarId === car.id ? "border-accent bg-accent/10" : "border-border hover:bg-secondary"}`}>
                            <div className="font-semibold">{car.title}</div><div className="text-sm text-muted-foreground">{car.year} · ${car.turnkey.toLocaleString()}</div>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-3xl border border-border bg-background p-5">
                    <div className="mb-5 grid gap-4 md:grid-cols-[220px,1fr]">
                      <div className="overflow-hidden rounded-2xl border border-border bg-muted">{(photoPreview || selectedCar.image) ? <img src={photoPreview || selectedCar.image} alt={selectedCar.title} className="aspect-[4/3] h-full w-full object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center text-sm text-muted-foreground">Нет фото</div>}</div>
                      <div className="rounded-2xl border border-dashed border-border bg-card p-4">
                        <div className="font-semibold">Фото карточки</div>
                        <p className="mt-1 text-xs text-muted-foreground">Можно выбрать сразу несколько файлов. Первое фото используется как главное.</p>
                        <input type="file" accept="image/*" multiple disabled={!canEdit || uploadingPhoto} onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length > 0) void handleUploadCarPhotos(files); e.target.value = ""; }} className="mt-4 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-accent-foreground" />
                        {uploadingPhoto && <div className="mt-3 text-sm text-muted-foreground">Загружаю фото...</div>}
                        <PhotoGallery photos={getCarPhotos(selectedCar)} mainPhoto={selectedCar.image} disabled={!canEdit} onSelect={(url) => { handleUpdateCar("image", url); setPhotoPreview(url); }} onDelete={handleDeleteCarPhoto} />
                      </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Название"><input value={selectedCar.title} disabled={!canEdit} onChange={(e) => handleUpdateCar("title", e.target.value)} className={inputClass} /></Field>
                      <Field label="Страна"><select value={selectedCar.country} disabled={!canEdit} onChange={(e) => { const next = e.target.value as CarCountry; handleUpdateCar("country", next); handleUpdateCar("flag", countryFlags[next]); }} className={inputClass}>{countries.map((c) => <option key={c}>{c}</option>)}</select></Field>
                      <Field label="Год"><input type="number" value={selectedCar.year} disabled={!canEdit} onChange={(e) => handleUpdateCar("year", Number(e.target.value))} className={inputClass} /></Field>
                      <Field label="Двигатель"><select value={selectedCar.engine} disabled={!canEdit} onChange={(e) => handleUpdateCar("engine", e.target.value as EngineType)} className={inputClass}>{engines.map((e) => <option key={e}>{e}</option>)}</select></Field>
                      <Field label="Состояние"><select value={selectedCar.condition ?? "С пробегом"} disabled={!canEdit} onChange={(e) => handleUpdateCar("condition", e.target.value as CarCondition)} className={inputClass}>{conditions.map((c) => <option key={c}>{c}</option>)}</select></Field>
                      <Field label="Цена под ключ"><input type="number" value={selectedCar.turnkey} disabled={!canEdit} onChange={(e) => handleUpdateCar("turnkey", Number(e.target.value))} className={inputClass} /></Field>
                      <Field label="Пробег"><input type="number" value={selectedCar.mileage} disabled={!canEdit} onChange={(e) => handleUpdateCar("mileage", Number(e.target.value))} className={inputClass} /></Field>
                      <Field label="URL фото"><input value={selectedCar.image} disabled={!canEdit} onChange={(e) => handleUpdateCar("image", e.target.value)} className={inputClass} /></Field>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "inventory" && (
              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold">Авто в наличии</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Отдельный список для публичной страницы «Авто в наличии».</p>
                  </div>
                  <Button
                    disabled={!canEdit}
                    onClick={() =>
                      updateContent((c) => {
                        const next = createCar(c.inventoryCars.length + 1, "stock");
                        setSelectedInventoryCarId(next.id);
                        return { ...c, inventoryCars: [...c.inventoryCars, { ...next, delivery: "В наличии", featured: true }] };
                      })
                    }
                  >
                    Добавить авто
                  </Button>
                </div>

                {!selectedInventoryCar ? (
                  <div className="rounded-3xl border border-dashed border-border bg-background p-8 text-center text-muted-foreground">
                    Добавьте первое авто в наличии.
                  </div>
                ) : (
                  <div className="grid gap-6 xl:grid-cols-[320px,1fr]">
                    <div className="space-y-5">
                      {countries.map((country) => (
                        <div key={country}>
                          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{country}</h3>
                          {sortedInventoryCars.filter((car) => car.country === country).map((car) => (
                            <button key={car.id} onClick={() => { setSelectedInventoryCarId(car.id); setInventoryPhotoPreview(""); }} className={`mb-2 w-full rounded-2xl border p-4 text-left ${selectedInventoryCarId === car.id ? "border-accent bg-accent/10" : "border-border hover:bg-secondary"}`}>
                              <div className="font-semibold">{car.title}</div>
                              <div className="text-sm text-muted-foreground">{car.condition ?? "С пробегом"} · ${car.turnkey.toLocaleString()}</div>
                            </button>
                          ))}
                        </div>
                      ))}
                    </div>

                    <div className="rounded-3xl border border-border bg-background p-5">
                      <div className="mb-5 grid gap-4 md:grid-cols-[220px,1fr]">
                        <div className="overflow-hidden rounded-2xl border border-border bg-muted">
                          {(inventoryPhotoPreview || selectedInventoryCar.image) ? <img src={inventoryPhotoPreview || selectedInventoryCar.image} alt={selectedInventoryCar.title} className="aspect-[4/3] h-full w-full object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center text-sm text-muted-foreground">Нет фото</div>}
                        </div>
                        <div className="rounded-2xl border border-dashed border-border bg-card p-4">
                          <div className="font-semibold">Фото карточки</div>
                          <p className="mt-1 text-xs text-muted-foreground">Можно выбрать сразу несколько файлов. Первое фото используется как главное.</p>
                          <input type="file" accept="image/*" multiple disabled={!canEdit || uploadingInventoryPhoto} onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length > 0) void handleUploadInventoryPhotos(files); e.target.value = ""; }} className="mt-4 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-accent-foreground" />
                          {uploadingInventoryPhoto && <div className="mt-3 text-sm text-muted-foreground">Загружаю фото...</div>}
                          <PhotoGallery photos={getCarPhotos(selectedInventoryCar)} mainPhoto={selectedInventoryCar.image} disabled={!canEdit} onSelect={(url) => { handleUpdateInventoryCar("image", url); setInventoryPhotoPreview(url); }} onDelete={handleDeleteInventoryPhoto} />
                        </div>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Название"><input value={selectedInventoryCar.title} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("title", e.target.value)} className={inputClass} /></Field>
                        <Field label="Страна"><select value={selectedInventoryCar.country} disabled={!canEdit} onChange={(e) => { const next = e.target.value as CarCountry; handleUpdateInventoryCar("country", next); handleUpdateInventoryCar("flag", countryFlags[next]); }} className={inputClass}>{countries.map((c) => <option key={c}>{c}</option>)}</select></Field>
                        <Field label="Состояние"><select value={selectedInventoryCar.condition ?? "С пробегом"} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("condition", e.target.value as CarCondition)} className={inputClass}>{conditions.map((c) => <option key={c}>{c}</option>)}</select></Field>
                        <Field label="Год"><input type="number" value={selectedInventoryCar.year} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("year", Number(e.target.value))} className={inputClass} /></Field>
                        <Field label="Двигатель"><select value={selectedInventoryCar.engine} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("engine", e.target.value as EngineType)} className={inputClass}>{engines.map((e) => <option key={e}>{e}</option>)}</select></Field>
                        <Field label="Цена под ключ"><input type="number" value={selectedInventoryCar.turnkey} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("turnkey", Number(e.target.value))} className={inputClass} /></Field>
                        <Field label="Цена за рубежом"><input type="number" value={selectedInventoryCar.priceAbroad} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("priceAbroad", Number(e.target.value))} className={inputClass} /></Field>
                        <Field label="Пробег"><input type="number" value={selectedInventoryCar.mileage} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("mileage", Number(e.target.value))} className={inputClass} /></Field>
                        <Field label="Статус/срок"><input value={selectedInventoryCar.delivery} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("delivery", e.target.value)} placeholder="В наличии / Под заказ / 7 дней" className={inputClass} /></Field>
                        <Field label="URL фото"><input value={selectedInventoryCar.image} disabled={!canEdit} onChange={(e) => handleUpdateInventoryCar("image", e.target.value)} className={inputClass} /></Field>
                        <label className="flex items-center gap-2 text-sm font-semibold">
                          <input disabled={!canEdit} type="checkbox" checked={selectedInventoryCar.published} onChange={(e) => handleUpdateInventoryCar("published", e.target.checked)} />
                          Показывать на сайте
                        </label>
                        <label className="flex items-center gap-2 text-sm font-semibold">
                          <input disabled={!canEdit} type="checkbox" checked={selectedInventoryCar.featured} onChange={(e) => handleUpdateInventoryCar("featured", e.target.checked)} />
                          Выделить
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === "content" && (
              <ContentEditor
                disabled={!canAdmin}
                content={content}
                onUpdate={updateContent}
              />
            )}
            {activeTab === "accounts" && <Accounts users={users} currentUserId={currentUser?.id ?? ""} form={accountForm} setForm={setAccountForm} onSubmit={handleCreateAccount} onDelete={deleteUser} />}
          </section>
        </div>
      </div>
    </main>
  );
};

const Accounts = ({ users, currentUserId, form, setForm, onSubmit, onDelete }: { users: { id: string; name: string; username: string; role: CmsRole }[]; currentUserId: string; form: CreateCmsUserInput; setForm: (form: CreateCmsUserInput) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onDelete: (id: string) => Promise<void> }) => (
  <div><h2 className="mb-5 text-2xl font-bold">Учетные записи</h2>
    <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-background p-5">
      <div className="grid gap-4 md:grid-cols-2"><Field label="Имя"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} /></Field><Field label="Логин"><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputClass} /></Field><Field label="Пароль"><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} /></Field><Field label="Роль"><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as CmsRole })} className={inputClass}><option value="admin">Админ</option><option value="editor">Редактор</option><option value="viewer">Просмотр</option></select></Field></div>
      <Button className="mt-5">Создать учетку</Button>
    </form>
    <div className="mt-6 grid gap-3">{users.map((user) => <div key={user.id} className="flex justify-between rounded-2xl border border-border bg-background p-4"><div><div className="font-semibold">{user.name} {user.id === currentUserId && <span className="text-sm text-muted-foreground">(вы)</span>}</div><div className="text-sm text-muted-foreground">{user.username} · {roleLabels[user.role]}</div></div><Button variant="destructive" disabled={user.role === "admin" || user.id === currentUserId} onClick={() => void onDelete(user.id)}>Удалить</Button></div>)}</div>
  </div>
);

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
  content,
  onUpdate,
}: {
  disabled: boolean;
  content: ReturnType<typeof useCms>["content"];
  onUpdate: ReturnType<typeof useCms>["updateContent"];
}) => {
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

  const updateCalculator = <K extends keyof typeof content.calculator>(
    field: K,
    value: (typeof content.calculator)[K],
  ) => {
    onUpdate((current) => ({ ...current, calculator: { ...current.calculator, [field]: value } }));
  };

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-2xl font-bold">Контент сайта</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Редактируйте ключевые данные сайта через поля. Изменения сохраняются сразу в CMS.
        </p>
      </div>

      <div className="space-y-6">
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
              <Field label="Email">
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
                    <Field label="Описание">
                      <textarea disabled={disabled} value={region.description} onChange={(e) => onUpdate((current) => ({ ...current, countries: current.countries.map((item) => item.id === region.id ? { ...item, description: e.target.value } : item) }))} className={textareaClass} />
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
                  </div>
                </div>
              ))}
            </div>
          </EditorSpoiler>
        </ContentEditorGroup>

        <ContentEditorGroup
          title="Калькулятор"
          description="Формула таможни, льгота и страны доставки."
        >
          <EditorSpoiler title="Настройки расчета">
            <p className="text-sm text-muted-foreground">
              Доставка считается по выбранной стране назначения. Для Беларуси отметьте у строки «Льгота таможни» — на сайте появится чекбокс (−50% к сумме таможни, множитель ниже).
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Таможня: % от цены авто (USD)">
                <input
                  disabled={disabled}
                  type="number"
                  step="0.1"
                  min={0}
                  value={content.calculator.customsRatePercent}
                  onChange={(e) => updateCalculator("customsRatePercent", Number.parseFloat(e.target.value) || 0)}
                  className={inputClass}
                />
              </Field>
              <Field label="Таможня: фиксированная часть, USD">
                <input
                  disabled={disabled}
                  type="number"
                  step={50}
                  min={0}
                  value={content.calculator.customsFixedUsd}
                  onChange={(e) => updateCalculator("customsFixedUsd", Number.parseInt(e.target.value, 10) || 0)}
                  className={inputClass}
                />
              </Field>
              <Field label="Множитель таможни при льготе (0.5 = платите 50%)">
                <input
                  disabled={disabled}
                  type="number"
                  step={0.05}
                  min={0}
                  max={1}
                  value={content.calculator.preferentialCustomsMultiplier}
                  onChange={(e) => updateCalculator("preferentialCustomsMultiplier", Number.parseFloat(e.target.value) || 0)}
                  className={inputClass}
                />
              </Field>
              <Field label="Текст чекбокса льготной растаможки">
                <textarea
                  disabled={disabled}
                  value={content.calculator.preferentialCustomsLabel}
                  onChange={(e) => updateCalculator("preferentialCustomsLabel", e.target.value)}
                  className={textareaClass}
                />
              </Field>
            </div>
          </EditorSpoiler>

          <EditorSpoiler title="Страны доставки">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold">Страны доставки (назначение)</span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  onClick={() =>
                    onUpdate((current) => {
                      const max = Math.max(0, ...current.calculator.destinations.map((d) => d.sortOrder));
                      return {
                        ...current,
                        calculator: {
                          ...current.calculator,
                          destinations: [
                            ...current.calculator.destinations,
                            {
                              id: `dest-${Date.now()}`,
                              label: "Новая страна",
                              deliveryUsd: 2000,
                              sortOrder: max + 1,
                              preferentialCustoms: false,
                            },
                          ],
                        },
                      };
                    })
                  }
                >
                  Добавить страну
                </Button>
              </div>
              <div className="space-y-4">
                {[...content.calculator.destinations]
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((dest) => (
                    <div key={dest.id} className="rounded-xl border border-border/80 p-4">
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:items-end">
                        <div className="space-y-1 lg:col-span-1">
                          <div className="text-sm font-semibold">Id</div>
                          <div className="rounded-xl border border-border bg-secondary/30 px-3 py-2 font-mono text-xs text-muted-foreground">{dest.id}</div>
                        </div>
                        <Field label="Название">
                          <input
                            disabled={disabled}
                            value={dest.label}
                            onChange={(e) =>
                              onUpdate((current) => ({
                                ...current,
                                calculator: {
                                  ...current.calculator,
                                  destinations: current.calculator.destinations.map((d) =>
                                    d.id === dest.id ? { ...d, label: e.target.value } : d,
                                  ),
                                },
                              }))
                            }
                            className={inputClass}
                          />
                        </Field>
                        <Field label="Доставка, USD">
                          <input
                            disabled={disabled}
                            type="number"
                            min={0}
                            step={50}
                            value={dest.deliveryUsd}
                            onChange={(e) =>
                              onUpdate((current) => ({
                                ...current,
                                calculator: {
                                  ...current.calculator,
                                  destinations: current.calculator.destinations.map((d) =>
                                    d.id === dest.id ? { ...d, deliveryUsd: Number.parseInt(e.target.value, 10) || 0 } : d,
                                  ),
                                },
                              }))
                            }
                            className={inputClass}
                          />
                        </Field>
                        <Field label="Порядок">
                          <input
                            disabled={disabled}
                            type="number"
                            value={dest.sortOrder}
                            onChange={(e) =>
                              onUpdate((current) => ({
                                ...current,
                                calculator: {
                                  ...current.calculator,
                                  destinations: current.calculator.destinations.map((d) =>
                                    d.id === dest.id ? { ...d, sortOrder: Number.parseInt(e.target.value, 10) || 0 } : d,
                                  ),
                                },
                              }))
                            }
                            className={inputClass}
                          />
                        </Field>
                        <label className="flex items-center gap-2 pb-2 text-sm font-semibold lg:col-span-1">
                          <input
                            disabled={disabled}
                            type="checkbox"
                            checked={dest.preferentialCustoms}
                            onChange={(e) =>
                              onUpdate((current) => ({
                                ...current,
                                calculator: {
                                  ...current.calculator,
                                  destinations: current.calculator.destinations.map((d) =>
                                    d.id === dest.id ? { ...d, preferentialCustoms: e.target.checked } : d,
                                  ),
                                },
                              }))
                            }
                          />
                          Льгота таможни (РБ)
                        </label>
                        <div className="flex items-end lg:justify-end">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={disabled || content.calculator.destinations.length <= 1}
                            onClick={() =>
                              onUpdate((current) => ({
                                ...current,
                                calculator: {
                                  ...current.calculator,
                                  destinations: current.calculator.destinations.filter((d) => d.id !== dest.id),
                                },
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
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="space-y-2 text-sm font-semibold"><span>{label}</span>{children}</label>;

export default Admin;
