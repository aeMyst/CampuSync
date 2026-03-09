import logoSrc from "@/assets/campusync-logo.svg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { LogOut, Search, User } from "lucide-react";

// TODO: replace these props with real user data from AuthContext once auth is set up
interface TopNavProps {
  userName?: string;
  universityName?: string;
  avatarUrl?: string;
}

// TODO: remove hardcoded info, pull from auth context and university context
export default function TopNav({
  userName = "Osha Wott",
  universityName = "University of Calgary",
}: TopNavProps) {
  // TODO: replace initials with actual avatar image once auth is setup, use avatarUrl from AuthContext, fall back to initials if no photo is set
  const getInitials = (name: string) => {
    const words = name.trim().split(/\s+/);
    const first = words[0]?.[0] ?? "";
    const last = words.length > 1 ? words[words.length - 1][0] : "";
    return (first + last).toUpperCase();
  };

  const initials = getInitials(userName);

  return (
    <header className="relative flex w-full items-center justify-between bg-white px-6 py-2 border-b border-gray-200">
      {/* Left: Logo */}
      <div className="flex items-center">
        <img src={logoSrc} alt="CampuSync Logo" className="h-16 w-auto" />
      </div>

      {/* Center: Search Bar */}
      <div className="absolute left-1/2 -translate-x-1/2 w-full max-w-xl px-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search clubs and events..."
            className="w-full rounded-full border-university-accent pl-10 focus:border-university-accent focus:ring-university-accent/20 focus-visible:border-university-accent focus-visible:ring-university-accent/20"
          />
        </div>
      </div>

      {/* Right: Role Badge + Avatar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-full border border-university-accent px-4 py-1 text-sm font-medium text-university-accent bg-transparent"
        >
          Student
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-9 w-9 rounded-full bg-university-accent cursor-pointer flex items-center justify-center text-white text-xs font-semibold"
            >
              {initials}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-university-accent border-none p-3 rounded-2xl shadow-lg"
          >
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="h-10 w-10 rounded-full bg-university-accent border-2 border-white flex items-center justify-center text-white text-sm font-semibold shrink-0">
                {initials}
              </div>
              <div className="text-white">
                <p className="font-semibold">{userName}</p>
                <p className="text-sm text-white/70">{universityName}</p>
              </div>
            </div>
            <DropdownMenuSeparator className="bg-white/30 my-2" />
            <div className="space-y-2">
              <DropdownMenuItem className="group flex items-center gap-3 rounded-full border border-white px-5 py-2.5 text-white transition-colors hover:bg-white hover:text-university-accent focus:bg-white focus:text-university-accent">
                <User className="h-4 w-4 text-white transition-colors group-hover:text-university-accent group-focus:text-university-accent" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="group flex items-center gap-3 rounded-full border border-white px-5 py-2.5 text-white transition-colors hover:bg-white hover:text-university-accent focus:bg-white focus:text-university-accent">
                <LogOut className="h-4 w-4 text-white transition-colors group-hover:text-university-accent group-focus:text-university-accent" />
                <span>Log Out</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
