import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function SearchFilterBar() {
  return (
    <div className="relative flex w-full items-center">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="text"
        placeholder="Search Activity..."
        className="h-12 w-full rounded-full border-2 border-admin-accent bg-background pl-11 pr-4 shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0"
      />
    </div>
  );
}
