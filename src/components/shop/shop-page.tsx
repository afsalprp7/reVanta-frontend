"use client";

import { useQuery } from "@tanstack/react-query";
import { Store } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageLoadError, PageLoading } from "@/components/forms/page-states";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import { Link } from "@/i18n/navigation";
import { CATEGORIES_QUERY_KEY, MY_SHOP_QUERY_KEY, shopApi } from "@/lib/api/shop";
import { ShopForm } from "./shop-form";

/** Is this a shop account ("I run a shop" or "I'm a wholesaler")? */
function isShopAccount(roles: string[]): boolean {
  return roles.includes("LOCAL_SHOP") || roles.includes("WHOLESALER");
}

/** My shop page: checks the account, loads the materials list and my shop, then shows the form. */
export function ShopPage() {
  const { user } = useUser();
  const roles = user?.roles ?? [];
  const shopAccount = isShopAccount(roles);

  // Only ask the backend when this is a shop account.
  const categories = useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: ({ signal }) => shopApi.categories(signal),
    staleTime: 5 * 60 * 1000, // the list rarely changes
    enabled: shopAccount,
  });
  const myShop = useQuery({
    queryKey: MY_SHOP_QUERY_KEY,
    queryFn: ({ signal }) => shopApi.getMine(signal),
    enabled: shopAccount,
  });

  if (!shopAccount) {
    return <NotShopAccount />;
  }
  if (categories.isPending || myShop.isPending) {
    return <PageLoading />;
  }
  if (categories.isError || myShop.isError) {
    return (
      <PageLoadError
        onRetry={() => {
          categories.refetch();
          myShop.refetch();
        }}
      />
    );
  }

  return (
    <ShopForm
      shop={myShop.data}
      newShopType={roles.includes("WHOLESALER") ? "WHOLESALER" : "LOCAL_SHOP"}
      materials={categories.data.categories}
    />
  );
}

/** Shown to accounts that are not shops. */
function NotShopAccount() {
  const t = useTranslations("Shop.notShop");
  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
      <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
        <Store className="size-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{t("title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("text")}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/profile">{t("goProfile")}</Link>
      </Button>
    </div>
  );
}
