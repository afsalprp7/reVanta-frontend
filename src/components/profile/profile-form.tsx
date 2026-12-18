"use client";

import { useId, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleCheck, Circle, MapPinned, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { DistrictSelect } from "@/components/forms/district-select";
import { FormCard } from "@/components/forms/form-card";
import { PageLoadError, PageLoading } from "@/components/forms/page-states";
import { SaveBar, type SaveState } from "@/components/forms/save-bar";
import { ToggleRow } from "@/components/forms/toggle-row";
import { LocationPicker } from "@/components/map/location-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/hooks/use-user";
import { ApiError } from "@/lib/api/client";
import { PROFILE_QUERY_KEY, profileApi, type MapPoint, type Profile, type ProfileChanges } from "@/lib/api/profile";
import { isDistrict } from "@/lib/kerala";
import { cn } from "@/lib/utils";

type ErrorKey = "phone" | "network" | "generic";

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
  const profile = useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: ({ signal }) => profileApi.get(signal),
  });

  if (profile.isPending) {
    return <PageLoading />;
  }
  if (profile.isError) {
    return <PageLoadError onRetry={() => profile.refetch()} />;
  }

  return <ProfileFields saved={profile.data.profile} />;
}

/** The form. Starts with what is saved, and keeps its own copy while the user edits. */
function ProfileFields({ saved }: { saved: Profile }) {
  const t = useTranslations("Profile");
  const tForm = useTranslations("Form");
  const queryClient = useQueryClient();
  const { user } = useUser();
  const phoneId = useId();
  const districtId = useId();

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
    { label: tForm("district.label"), done: district !== "" },
    { label: t("location.label"), done: location !== null },
  ];
  const doneCount = checklist.filter((item) => item.done).length;

  // The message shown in the save bar when something is wrong.
  let errorText: string | null = null;
  if (error === "phone") {
    errorText = t("errors.phone");
  } else if (error) {
    errorText = tForm(`errors.${error}`);
  }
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
          <FormCard icon={<Phone className="size-4" aria-hidden />} title={t("contact.title")} text={t("contact.text")}>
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

              <ToggleRow
                title={t("whatsappTitle")}
                text={t("whatsapp")}
                checked={whatsapp}
                onChange={(checked) => {
                  setWhatsapp(checked);
                  edited();
                }}
              />

              <div className="space-y-2">
                <Label htmlFor={districtId}>{tForm("district.label")}</Label>
                <DistrictSelect
                  id={districtId}
                  value={district}
                  onChange={(value) => {
                    setDistrict(value);
                    edited();
                  }}
                />
              </div>
            </div>
          </FormCard>

          {/* Save (desktop only; phones use the bar at the bottom of the screen) */}
          <div className="hidden rounded-2xl border bg-card p-4 shadow-sm lg:block">
            <SaveBar errorText={errorText} saveState={saveState} saving={save.isPending} />
          </div>
        </div>

        {/* ---------- Right column: the big map ---------- */}
        <FormCard icon={<MapPinned className="size-4" aria-hidden />} title={t("location.label")} text={t("location.help")} className="overflow-hidden">
          <LocationPicker
            point={location}
            placeName={placeName}
            onChange={(point, name) => {
              setLocation(point);
              setPlaceName(name);
              edited();
            }}
          />
        </FormCard>
      </div>

      {/* ---------- Save bar for phones: stays at the bottom of the screen ---------- */}
      <div className="sticky bottom-0 z-10 mt-6 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-lg lg:hidden">
        <SaveBar errorText={errorText} saveState={saveState} saving={save.isPending} />
      </div>
    </form>
  );
}
