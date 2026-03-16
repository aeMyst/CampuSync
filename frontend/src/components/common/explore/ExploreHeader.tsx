import * as React from "react";

export type ExploreHeaderProps = {
  title?: string;
  children?: React.ReactNode;
};

export function ExploreHeader({ title = "Explore", children }: ExploreHeaderProps) {
  return (
    <section className="rounded-3xl bg-white/70 p-6 shadow-sm backdrop-blur">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold leading-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">Browse clubs, events, and more.</p>
      </div>

      {children ? <div className="mt-6">{children}</div> : null}
    </section>
  );
}
