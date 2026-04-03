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
        "gap-0 overflow-hidden rounded-2xl border border-university-accent/25 bg-white py-0 shadow-sm ring-1 ring-university-accent/10",
        className,
      )}
    >
      <CardHeader className="border-b border-university-accent/20 bg-university-accent/5 px-6 pb-5 pt-6 sm:px-8 sm:pt-7">
        <CardTitle className="text-lg font-semibold leading-tight tracking-tight text-black sm:text-xl">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
        {children}
      </CardContent>
    </Card>
  );
}
