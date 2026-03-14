import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type ExploreFilterProps = {
  value?: string;
  onChange?: (value: string) => void;
  onFilterClick?: () => void;
};

export function ExploreFilter({ value = "", onChange, onFilterClick }: ExploreFilterProps) {
  return (
    <div className="flex w-full max-w-xl items-center gap-2">
      <div className="flex w-full items-center gap-2 rounded-full border border-border bg-background px-3 py-2 shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search clubs and events..."
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          className="border-0 bg-transparent px-0 py-0"
        />
      </div>
      <Button
        size="sm"
        variant="ghost"
        className="bg-[#EF6F6C] text-white hover:bg-[#d25452] focus-visible:ring-[#EF6F6C]/50"
        onClick={onFilterClick}
      >
        Filter
      </Button>
    </div>
  );
}
