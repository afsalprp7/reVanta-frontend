"use client";

import { useId, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Info, MapPinned, Package, Store, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { DistrictSelect } from "@/components/forms/district-select";
import { FormCard } from "@/components/forms/form-card";
import { SaveBar, type SaveState } from "@/components/forms/save-bar";
import { ToggleRow } from "@/components/forms/toggle-row";
import { LocationPicker } from "@/components/map/location-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";
import type { MapPoint } from "@/lib/api/profile";
import { MY_SHOP_QUERY_KEY, shopApi, type Material, type MyShop, type NewShop, type ShopChanges, type ShopMaterialInput, type ShopType } from "@/lib/api/shop";
import { isDistrict } from "@/lib/kerala";
import { MaterialsPicker, type ChosenMaterials } from "./materials-picker";
import { ShopStatus } from "./shop-status";

/** Problems found before or after saving. Shop errors come from "Shop.errors", the rest from "Form.errors". */
type ErrorKey = "name" | "address" | "district" | "location" | "materials" | "price" | "check" | "exists" | "network" | "generic";

const MAX_PRICE = 100000;

/** "1,200.50" -> 1200.5, "" -> null (no price), anything wrong -> "bad". */
function readPrice(text: string): number | null | "bad" {
  const clean = text.replace(/,/g, "").trim();
  if (clean === "") {
    return null;
  }
  const price = Number(clean);
  if (Number.isNaN(price) || price < 0 || price > MAX_PRICE) {
    return "bad";
  }
  return price;
}

/** The materials of a saved shop, in the form's format: { materialId: priceText }. */
function chosenFromShop(shop: MyShop | null): ChosenMaterials {
  const chosen: ChosenMaterials = {};
  for (const m of shop?.materials ?? []) {
    chosen[m.categoryId] = m.pricePerUnit === null ? "" : String(m.pricePerUnit);
  }
  return chosen;
}

function samePoint(a: MapPoint | null, b: MapPoint | null): boolean {
  return a !== null && b !== null && a.lat === b.lat && a.lng === b.lng;
}

interface ShopFormProps {
  /** The saved shop, or null when setting up a new one. */
  shop: MyShop | null;
  /** Type for a new shop (from the account). */
  newShopType: ShopType;
  materials: Material[];
}

/** Set up or change my shop. Starts with what is saved, and keeps its own copy while the user edits. */
export function ShopForm({ shop, newShopType, materials }: ShopFormProps) {
  const t = useTranslations("Shop");
  const tForm = useTranslations("Form");
  const queryClient = useQueryClient();
  const nameId = useId();
  const addressId = useId();
  const districtId = useId();
  const radiusId = useId();

  const [name, setName] = useState(shop?.name ?? "");
  const [address, setAddress] = useState(shop?.address ?? "");
  const [district, setDistrict] = useState(shop && isDistrict(shop.district) ? shop.district : "");
  const [location, setLocation] = useState<MapPoint | null>(shop?.location ?? null);
  const [placeName, setPlaceName] = useState<string | null>(shop?.placeName ?? null);
  const [radius, setRadius] = useState(shop?.serviceRadiusKm ?? 10);
  const [hasVehicle, setHasVehicle] = useState(shop?.hasVehicle ?? false);
  const [showPhone, setShowPhone] = useState(shop?.showPhone ?? true);
  const [chosen, setChosen] = useState<ChosenMaterials>(chosenFromShop(shop));
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  // Any change: show "unsaved changes" and hide old errors.
  const edited = () => {
    setSaveState("unsaved");
    setError(null);
  };

  const save = useMutation({
    mutationFn: (data: { isNew: true; shop: NewShop } | { isNew: false; changes: ShopChanges }) =>
      data.isNew ? shopApi.create(data.shop) : shopApi.update(data.changes),
    onSuccess: (savedShop) => {
      queryClient.setQueryData(MY_SHOP_QUERY_KEY, savedShop);
      setSaveState("saved");
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        setError("exists");
      } else if (err instanceof ApiError && (err.code === "NETWORK_ERROR" || err.code === "TIMEOUT")) {
        setError("network");
      } else if (err instanceof ApiError && (err.code === "VALIDATION_ERROR" || err.code === "BAD_REQUEST")) {
        setError("check");
      } else {
        setError("generic");
      }
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // 1. Check the form, top to bottom.
    if (name.trim().length < 2) {
      setError("name");
      return;
    }
    if (address.trim().length < 5) {
      setError("address");
      return;
    }
    if (district === "") {
      setError("district");
      return;
    }
    if (!location) {
      setError("location");
      return;
    }
    if (Object.keys(chosen).length === 0) {
      setError("materials");
      return;
    }
    const materialList: ShopMaterialInput[] = [];
    for (const [id, priceText] of Object.entries(chosen)) {
      const price = readPrice(priceText);
      if (price === "bad") {
        setError("price");
        return;
      }
      materialList.push({ categoryId: id, pricePerUnit: price });
    }
    setError(null);

    // 2. New shop: send everything.
    if (!shop) {
      save.mutate({
        isNew: true,
        shop: {
          name: name.trim(),
          address: address.trim(),
          district,
          location,
          ...(placeName && { placeName }),
          serviceRadiusKm: radius,
          hasVehicle,
          showPhone,
          materials: materialList,
        },
      });
      return;
    }

    // 3. Existing shop: send the details, and the location only if it moved
    //    (a new location sends a verified shop for a new check).
    const changes: ShopChanges = {
      name: name.trim(),
      address: address.trim(),
      district,
      serviceRadiusKm: radius,
      hasVehicle,
      showPhone,
      materials: materialList,
    };
    if (!samePoint(location, shop.location)) {
      changes.location = location;
      if (placeName) {
        changes.placeName = placeName;
      }
    }
    save.mutate({ isNew: false, changes });
  };

  // Checklist in the status card
  const checklist = [
    { label: t("checklist.nameAddress"), done: name.trim().length >= 2 && address.trim().length >= 5 },
    { label: tForm("district.label"), done: district !== "" },
    { label: t("checklist.location"), done: location !== null },
    { label: t("checklist.materials"), done: Object.keys(chosen).length > 0 },
  ];

  // The message in the save bar when something is wrong.
  let errorText: string | null = null;
  if (error === "network" || error === "generic") {
    errorText = tForm(`errors.${error}`);
  } else if (error) {
    errorText = t(`errors.${error}`);
  }

  const chosenCount = Object.keys(chosen).length;

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* ---------- Row 1: status + details (left), big map (right) ---------- */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-6">
          <ShopStatus shop={shop} type={shop?.type ?? newShopType} checklist={checklist} />

          <FormCard icon={<Store className="size-4" aria-hidden />} title={t("details.title")} text={t("details.text")}>
            <div className="space-y-5 p-5">
              <div className="space-y-2">
                <Label htmlFor={nameId}>{t("details.name")}</Label>
                <Input
                  id={nameId}
                  maxLength={80}
                  placeholder={t("details.namePlaceholder")}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    edited();
                  }}
                  aria-invalid={error === "name" ? true : undefined}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={addressId}>{t("details.address")}</Label>
                <textarea
                  id={addressId}
                  rows={2}
                  maxLength={200}
                  placeholder={t("details.addressPlaceholder")}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    edited();
                  }}
                  aria-invalid={error === "address" ? true : undefined}
                  className="w-full resize-none rounded-lg border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-invalid:border-destructive"
                />
              </div>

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

              {/* Only for verified shops: changing these needs a new check */}
              {shop?.verified && (
                <p className="flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                  <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  {t("details.recheckNote")}
                </p>
              )}
            </div>
          </FormCard>
        </div>

        <FormCard icon={<MapPinned className="size-4" aria-hidden />} title={t("location.title")} text={t("location.text")} className="overflow-hidden">
          <LocationPicker
            point={location}
            placeName={placeName}
            mapHeight="h-[26rem] sm:h-[30rem] lg:h-[37rem]"
            onChange={(point, newName) => {
              setLocation(point);
              setPlaceName(newName);
              edited();
            }}
          />
        </FormCard>
      </div>

      {/* ---------- Row 2: service (left), materials and prices (right) ---------- */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <FormCard icon={<Truck className="size-4" aria-hidden />} title={t("service.title")} text={t("service.text")}>
          <div className="space-y-5 p-5">
            <div className="space-y-2">
              <Label htmlFor={radiusId}>{t("service.radius")}</Label>
              <input
                id={radiusId}
                type="range"
                min={1}
                max={50}
                step={1}
                value={radius}
                onChange={(e) => {
                  setRadius(Number(e.target.value));
                  edited();
                }}
                className="w-full accent-primary"
              />
              <p className="text-sm font-medium text-primary">{t("service.radiusValue", { km: radius })}</p>
            </div>
            <ToggleRow
              title={t("service.vehicleTitle")}
              text={t("service.vehicleText")}
              checked={hasVehicle}
              onChange={(checked) => {
                setHasVehicle(checked);
                edited();
              }}
            />
            <ToggleRow
              title={t("service.phoneTitle")}
              text={t("service.phoneText")}
              checked={showPhone}
              onChange={(checked) => {
                setShowPhone(checked);
                edited();
              }}
            />
          </div>
        </FormCard>

        <FormCard
          icon={<Package className="size-4" aria-hidden />}
          title={t("materials.title")}
          text={t("materials.text")}
          aside={
            <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
              {t("materials.selected", { count: chosenCount })}
            </span>
          }
        >
          <MaterialsPicker
            materials={materials}
            chosen={chosen}
            onChange={(next) => {
              setChosen(next);
              edited();
            }}
          />
        </FormCard>
      </div>

      {/* ---------- Save bar: stays at the bottom of the screen ---------- */}
      <div className="sticky bottom-0 z-10 mt-6 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:shadow-lg">
        <SaveBar
          errorText={errorText}
          saveState={saveState}
          saving={save.isPending}
          buttonText={shop ? undefined : t("create")}
        />
      </div>
    </form>
  );
}
