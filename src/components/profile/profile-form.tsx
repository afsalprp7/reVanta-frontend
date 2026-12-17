"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CircleCheck, Circle, Loader2, MapPinned, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/hooks/use-user";
import { ApiError } from "@/lib/api/client";
import { PROFILE_QUERY_KEY, profileApi, type MapPoint, type Profile, type ProfileChanges } from "@/lib/api/profile";
import { isDistrict, KERALA_DISTRICTS } from "@/lib/kerala";
import { cn } from "@/lib/utils";
import { LocationPicker } from "./location-picker";

type ErrorKey = "phone" | "network" | "generic";

/** What the save bar at the bottom says. */
type SaveState = "idle" | "unsaved" | "saved";

/** Same rule as the backend: 10 digits starting with 6-9, optional +91 in front. */
function isValidPhone(phone: string): boolean {
  return /^(?:\+?91)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ""));
}

/** "+919847012345" -> "9847012345" (we show +91 in front of the box). */
function phoneWithoutCode(phone: string | null): string {
  return phone ? phone.replace(/^\+91/, "") : "";
}

/** Loads the profile, then shows the form. */
export function ProfileForm() {
  const t = useTranslations("Profile");
  const profile = useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: ({ signal }) => profileApi.get(signal),
  });

  if (profile.isPending) {
    return (
      <div className="flex justify-center py-24" role="status" aria-label={t("loading")}>
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  if (profile.isError) {
    return (
      <div className="space-y-4 rounded-2xl border bg-card py-12 text-center">
        <p role="alert" className="text-sm font-medium text-destructive">
          {t("errors.loadFailed")}
        </p>
        <Button variant="outline" onClick={() => profile.refetch()}>
          {t("tryAgain")}
        </Button>
      </div>
    );
  }

  return <ProfileFields saved={profile.data.profile} />;
}

/** A white box with a title, used for each part of the page. */
function Card({ icon, title, text, children, className }: { icon: ReactNode; title: string; text: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border bg-card shadow-sm", className)}>
      <header className="flex items-start gap-3 border-b px-5 py-4">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">{icon}</span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

/** Status text + Save button. */
function SaveBar({ error, saveState, saving }: { error: ErrorKey | null; saveState: SaveState; saving: boolean }) {
  const t = useTranslations("Profile");
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0 text-sm" aria-live="polite">
        {error ? (
          <p role="alert" className="font-medium text-destructive">
            {t(`errors.${error}`)}
          </p>
        ) : saveState === "saved" ? (
          <p className="flex items-center gap-1.5 font-medium text-primary">
            <Check className="size-4" aria-hidden /> {t("saveBar.saved")}
          </p>
        ) : saveState === "unsaved" ? (
          <p className="flex items-center gap-2 font-medium">
            <span className="size-2 shrink-0 rounded-full bg-amber-500" aria-hidden /> {t("saveBar.unsaved")}
          </p>
        ) : (
          <p className="text-muted-foreground">{t("saveBar.idle")}</p>
        )}
      </div>
      <Button type="submit" size="lg" className="shrink-0 px-6" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="animate-spin" aria-hidden /> {t("saving")}
          </>
        ) : (
          t("save")
        )}
      </Button>
    </div>
  );
}

/** The form. Starts with what is saved, and keeps its own copy while the user edits. */
function ProfileFields({ saved }: { saved: Profile }) {
  const t = useTranslations("Profile");
  const tDistricts = useTranslations("Districts");
  const queryClient = useQueryClient();
  const { user } = useUser();
  const phoneId = useId();
  const districtId = useId();
  const whatsappId = useId();

  const [phone, setPhone] = useState(phoneWithoutCode(saved.phone));
  const [whatsapp, setWhatsapp] = useState(saved.whatsappEnabled);
  const [district, setDistrict] = useState(isDistrict(saved.district) ? saved.district : "");
  const [location, setLocation] = useState<MapPoint | null>(saved.location);
  const [placeName, setPlaceName] = useState<string | null>(saved.placeName);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const save = useMutation({
    mutationFn: (changes: ProfileChanges) => profileApi.save(changes),
    onSuccess: (data) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, data);
      setSaveState("saved");
    },
    onError: (err) => {
      if (err instanceof ApiError && (err.code === "NETWORK_ERROR" || err.code === "TIMEOUT")) {
        setError("network");
        return;
      }
      setError("generic");
    },
  });

  // Any change: show "unsaved changes" in the save bar.
  const edited = () => setSaveState("unsaved");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (phone.trim() !== "" && !isValidPhone(phone)) {
      setError("phone");
      return;
    }
    setError(null);

    // Send only what is filled in.
    const changes: ProfileChanges = { whatsappEnabled: whatsapp };
    if (phone.trim() !== "") {
      changes.phone = phone;
    }
    if (district !== "") {
      changes.district = district;
    }
    if (location) {
      changes.location = location;
      if (placeName) {
        changes.placeName = placeName;
      }
    }
    save.mutate(changes);
  };

  // The checklist on the left: what is filled in so far.
  const checklist = [
    { label: t("phone.label"), done: isValidPhone(phone) },
    { label: t("district.label"), done: district !== "" },
    { label: t("location.label"), done: location !== null },
  ];
  const doneCount = checklist.filter((item) => item.done).length;
  const initial = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        {/* ---------- Left column (stays in view on desktop while the map scrolls) ---------- */}
        <div className="space-y-6 lg:sticky lg:top-20">
          {/* Who you are + checklist */}
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{user?.name}</p>
                <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{t("checklist.title")}</span>
                <span className="text-muted-foreground">{t("checklist.done", { count: doneCount })}</span>
              </div>
              {/* Progress bar */}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / 3) * 100}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5">
                {checklist.map((item) => (
                  <li key={item.label} className={cn("flex items-center gap-2 text-sm", item.done ? "text-foreground" : "text-muted-foreground")}>
                    {item.done ? <CircleCheck className="size-4 text-primary" aria-hidden /> : <Circle className="size-4" aria-hidden />}
                    {item.label}
                    <span className="sr-only">{item.done ? t("checklist.isDone") : t("checklist.notDone")}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Contact details */}
          <Card icon={<Phone className="size-4" aria-hidden />} title={t("contact.title")} text={t("contact.text")}>
            <div className="space-y-5 p-5">
              <div className="space-y-2">
                <Label htmlFor={phoneId}>{t("phone.label")}</Label>
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 bg-muted px-3 text-sm text-muted-foreground">+91</span>
                  <Input
                    id={phoneId}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={14}
                    placeholder="98470 12345"
                    className="rounded-l-none"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      edited();
                    }}
                    aria-invalid={error === "phone" ? true : undefined}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{t("phone.help")}</p>
              </div>

              <label htmlFor={whatsappId} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-3.5">
                <span>
                  <span className="block text-sm font-medium">{t("whatsappTitle")}</span>
                  <span className="block text-xs text-muted-foreground">{t("whatsapp")}</span>
                </span>
                <input
                  id={whatsappId}
                  type="checkbox"
                  checked={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(e.target.checked);
                    edited();
                  }}
                  className="mt-0.5 size-5 shrink-0 accent-primary"
                />
              </label>

              <div className="space-y-2">
                <Label htmlFor={districtId}>{t("district.label")}</Label>
                <select
                  id={districtId}
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    edited();
                  }}
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <option value="">{t("district.choose")}</option>
                  {KERALA_DISTRICTS.map((name) => (
                    <option key={name} value={name}>
                      {tDistricts(name)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Save (desktop only; phones use the bar at the bottom of the screen) */}
          <div className="hidden rounded-2xl border bg-card p-4 shadow-sm lg:block">
            <SaveBar error={error} saveState={saveState} saving={save.isPending} />
          </div>
        </div>

        {/* ---------- Right column: the big map ---------- */}
        <Card icon={<MapPinned className="size-4" aria-hidden />} title={t("location.label")} text={t("location.help")} className="overflow-hidden">
          <LocationPicker
            point={location}
            placeName={placeName}
            onChange={(point, name) => {
              setLocation(point);
              setPlaceName(name);
              edited();
            }}
          />
        </Card>
      </div>

      {/* ---------- Save bar for phones: stays at the bottom of the screen ---------- */}
      <div className="sticky bottom-0 z-10 mt-6 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-lg lg:hidden">
        <SaveBar error={error} saveState={saveState} saving={save.isPending} />
      </div>
    </form>
  );
}
