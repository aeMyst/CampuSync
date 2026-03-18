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
  "h-12 min-w-[7rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent transition-colors hover:bg-admin-accent hover:text-white focus-visible:ring-admin-accent/30 data-[state=open]:bg-admin-accent data-[state=open]:text-white";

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
        <DropdownMenuContent align="end" className="min-w-[10rem]">
          <DropdownMenuItem>Most recent</DropdownMenuItem>
          <DropdownMenuItem>Oldest first</DropdownMenuItem>
          <DropdownMenuItem>University A–Z</DropdownMenuItem>
          <DropdownMenuItem>University Z–A</DropdownMenuItem>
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
        <DropdownMenuContent align="end" className="min-w-[10rem]">
          <DropdownMenuItem>All activity</DropdownMenuItem>
          <DropdownMenuItem>Approved</DropdownMenuItem>
          <DropdownMenuItem>Declined</DropdownMenuItem>
          <DropdownMenuItem>Pending</DropdownMenuItem>
          <DropdownMenuItem>New requests</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
