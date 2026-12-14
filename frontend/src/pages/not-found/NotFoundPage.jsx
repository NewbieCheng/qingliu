import React from "react";
import { Link } from "@/shared/router/index.js";
import { Button } from "@/shared/ui/Button.jsx";
import { EmptyState } from "@/shared/ui/EmptyState.jsx";
import { DoorOpenIcon } from "@/shared/ui/icons.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <main>
      <EmptyState title={t("route.not_found_title")}>
        <p>{t("route.not_found_help")}</p>
        <Button asChild variant="ghost" className="back">
          <Link to="/">
            <DoorOpenIcon size={15} />
            {t("route.back_customers")}
          </Link>
        </Button>
      </EmptyState>
    </main>
  );
}
