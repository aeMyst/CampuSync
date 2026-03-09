import logoSrc from "@/assets/campusync-logo.svg";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function TopNav() {
  return (
    <header className="flex w-full items-center justify-between bg-white px-6 py-2 border-b border-gray-200">
      {/* Left: Logo */}
      <div className="flex items-center">
        <img src={logoSrc} alt="CampuSync Logo" className="h-16 w-auto" />
      </div>

      {/* Center: Search Bar */}
      <div className="flex-1 max-w-xl mx-8">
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
        <div className="h-9 w-9 rounded-full bg-university-accent" />
      </div>
    </header>
  );
}
