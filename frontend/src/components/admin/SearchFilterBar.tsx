import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, ChevronDown, Filter, Search } from "lucide-react";

const triggerClass =
  "h-12 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";

const dropdownContentClass =
  "min-w-[10rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";

const dropdownItemClass =
  "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";

export default function SearchFilterBar() {
  return (
    <div className="flex w-full items-center gap-3">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search Activity..."
          className="h-12 w-full rounded-full border-2 border-admin-accent bg-background pl-11 pr-4 shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0"
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={triggerClass}>
            <ArrowUpDown className="h-4 w-4" />
            Sort
            <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={dropdownContentClass}>
          <DropdownMenuItem className={dropdownItemClass}>
            Most recent
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            Oldest first
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            University A–Z
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            University Z–A
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={triggerClass}>
            <Filter className="h-4 w-4" />
            Filter
            <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={dropdownContentClass}>
          <DropdownMenuItem className={dropdownItemClass}>
            All activity
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            Approved
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            Declined
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            Pending
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass}>
            New requests
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
