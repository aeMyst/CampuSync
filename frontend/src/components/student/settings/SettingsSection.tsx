import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SettingsSectionTitle } from "@/types/settings";

export type SettingsSectionProps = {
  title: SettingsSectionTitle;
  children?: ReactNode;
  className?: string;
};

export function SettingsSection({
  title,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <Card
      className={cn(
        "gap-0 overflow-hidden rounded-2xl border-2 border-university-accent/25 bg-white py-0 shadow-[0_4px_24px_-8px_rgba(239,111,108,0.18)]",
        className,
      )}
    >
      <CardHeader className="border-b-2 border-university-accent/15 bg-gradient-to-br from-university-accent/[0.09] to-university-accent/[0.03] px-8 pb-5 pt-7">
        <CardTitle className="text-lg font-semibold leading-tight tracking-tight text-university-accent sm:text-xl">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-8 pb-9 pt-8">{children}</CardContent>
    </Card>
  );
}
