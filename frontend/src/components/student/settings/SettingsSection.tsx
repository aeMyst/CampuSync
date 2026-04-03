import * as React from "react";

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
  children?: React.ReactNode;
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
        "gap-0 rounded-2xl border-university-accent/20 bg-university-accent/10 py-0 shadow-none",
        className,
      )}
    >
      <CardHeader className="border-b border-university-accent/15 px-6 pb-4 pt-6">
        <CardTitle className="text-lg font-semibold leading-tight text-black">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6 pb-6 pt-4">{children}</CardContent>
    </Card>
  );
}
