import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
}

export default function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="flex items-center gap-5 rounded-lg border-3 border-admin-accent bg-[var(--color-light-coral)] p-6">
      <div className="flex h-15 w-15 items-center justify-center rounded-full bg-admin-accent text-white [&>svg]:h-8 [&>svg]:w-8">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-bold text-gray-900">{label}</span>
        <span className="text-3xl font-bold text-admin-accent">{value}</span>
      </div>
    </div>
  );
}
