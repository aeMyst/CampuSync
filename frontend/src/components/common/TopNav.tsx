import logoSrc from "@/assets/campusync-logo.svg";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useQuery } from "@tanstack/react-query";

import { getApprovedUniversities } from "@/api/university/universityApi";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useRole } from "@/context/RoleContext";
import { useUniversityName } from "@/hooks/university/useUniversityName";
import { ChevronDown, ChevronUp, LogOut, Search, User } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export type UserRole = "Student" | "Executive" | "Student Union";

function emailDomain(email: string): string {
  const at = email.lastIndexOf("@");
  if (at === -1) return "";
  return email
    .slice(at + 1)
    .trim()
    .toLowerCase();
}

interface TopNavProps {
  userName?: string;
  universityName?: string;
  avatarUrl?: string;
  role?: UserRole;
  onRoleChange?: (role: UserRole) => void;
}

export default function TopNav({ userName: userNameProp, universityName: universityNameProp, role: roleProp, onRoleChange }: TopNavProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { role: contextRole, setRole, canBeExec, canBeSU } = useRole();
  const resolvedUniversityName = useUniversityName();
  const domain = user?.email ? emailDomain(user.email) : "";
  const { isPending: universityNameLoading } = useQuery({
    queryKey: ["universities", "approved"],
    queryFn: getApprovedUniversities,
    enabled: Boolean(domain),
    staleTime: 5 * 60_000,
  });
  const showUniversitySkeleton = Boolean(domain) && universityNameLoading;
  const role = roleProp ?? contextRole;

  const userName = userNameProp ?? (user ? [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || user.email : "User");

  const isExec = canBeExec;
  const isSU = canBeSU;

  const [roleOpen, setRoleOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const getInitials = (name: string) => {
    const words = name.trim().split(/\s+/);
    const first = words[0]?.[0] ?? "";
    const last = words.length > 1 ? words[words.length - 1][0] : "";
    return (first + last).toUpperCase();
  };

  const initials = getInitials(userName);
  const avatarUrl = user?.avatarUrl ?? null;

  const handleRoleSelect = (nextRole: UserRole) => {
    setRole(nextRole);
    onRoleChange?.(nextRole);
    setRoleOpen(false);
    if (nextRole === "Student") navigate("/student/following");
    else if (nextRole === "Executive") navigate("/exec/dashboard");
    else if (nextRole === "Student Union") navigate("/su/dashboard");
  };

  return (
    <>
      <header className="flex min-w-0 w-full items-center px-4 py-2.5 sm:px-8 md:px-6 md:py-0">
        {/* Left: Logo */}
        <div className="flex min-w-0 shrink-0 items-center">
          <Link to="/student/following">
            <img
              src={logoSrc}
              alt="CampuSync Logo"
              className="h-22 w-auto"
            />
          </Link>
        </div>

        {/* Center: Search Bar (desktop) */}
        <div className="hidden min-w-0 flex-1 justify-center px-6 md:flex">
          <div className="w-full max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search clubs and events..."
                className="w-full rounded-full border-university-accent pl-10 focus:border-university-accent focus:ring-university-accent/20 focus-visible:border-university-accent focus-visible:ring-university-accent/20"
              />
            </div>
          </div>
        </div>

        {/* Right: Mobile search + Role Badge + Avatar */}
        <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2 md:gap-3">
          <button
            type="button"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-university-accent transition-colors hover:bg-university-accent/10 md:hidden"
            onClick={() => {
              setMobileSearchOpen((open) => !open);
            }}
            aria-expanded={mobileSearchOpen}
            aria-label={mobileSearchOpen ? "Close search" : "Open search"}
          >
            <Search className="h-6 w-6" />
          </button>
          <div className="relative hidden md:block">
            <Collapsible
              open={roleOpen}
              onOpenChange={setRoleOpen}
            >
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className={`relative w-36 p-2 text-sm font-medium cursor-pointer border border-university-accent ${role === "Student" ? "bg-white text-university-accent" : "bg-university-accent text-white"} ${roleOpen ? "rounded-t-lg" : "rounded-lg"}`}
                >
                  <span className="block w-full text-center pr-4">{role}</span>
                  {roleOpen ? <ChevronUp className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4" /> : <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4" />}
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="absolute top-full right-0 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 overflow-hidden">
                <div className="w-36 bg-white border-l border-r border-b border-university-accent rounded-b-lg shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      handleRoleSelect("Student");
                    }}
                    className={`w-full text-left pl-3 py-2 text-sm transition-colors text-university-accent bg-white hover:bg-university-accent hover:text-white ${role === "Student" ? "font-semibold" : ""} ${!isExec && !isSU ? "rounded-b-lg" : ""}`}
                  >
                    Student
                  </button>
                  {isExec && (
                    <button
                      type="button"
                      onClick={() => {
                        handleRoleSelect("Executive");
                      }}
                      className={`w-full text-left pl-3 py-2 text-sm transition-colors text-university-accent bg-white hover:bg-university-accent hover:text-white ${role === "Executive" ? "font-semibold" : ""} ${!isSU ? "rounded-b-lg" : ""}`}
                    >
                      Executive
                    </button>
                  )}
                  {isSU && (
                    <button
                      type="button"
                      onClick={() => {
                        handleRoleSelect("Student Union");
                      }}
                      className={`w-full text-left pl-3 py-2 text-sm transition-colors text-university-accent bg-white hover:bg-university-accent hover:text-white rounded-b-lg ${role === "Student Union" ? "font-semibold" : ""}`}
                    >
                      Student Union
                    </button>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="h-12 w-12 shrink-0 rounded-full bg-university-accent cursor-pointer flex items-center justify-center text-white text-sm font-semibold overflow-hidden"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={userName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-university-accent border-none p-3 rounded-2xl shadow-lg"
            >
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="h-10 w-10 rounded-full bg-university-accent border-2 border-white flex items-center justify-center text-white text-sm font-semibold shrink-0 overflow-hidden">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div className="text-white">
                  <p className="font-semibold">{userName}</p>
                  <p className="text-sm text-white/70">
                    {universityNameProp ??
                      (showUniversitySkeleton ? (
                        <span
                          className="inline-block h-3.5 w-28 max-w-[12rem] animate-pulse rounded bg-white/25"
                          aria-hidden
                        />
                      ) : (
                        (resolvedUniversityName ?? "—")
                      ))}
                  </p>
                </div>
              </div>
              <DropdownMenuSeparator className="bg-white/30 my-2" />
              <div className="md:hidden space-y-2">
                <div className="px-3 pb-1 pt-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-white/70">Current role</p>
                  <p className="text-base font-semibold text-white">{role}</p>
                </div>
                <DropdownMenuItem
                  className={`relative flex w-full cursor-pointer items-center justify-start rounded-sm border-y-0 border-r-0 border-l-4 border-solid px-3 py-2 text-left text-sm text-white outline-none transition-colors hover:bg-white/10 focus:bg-white/10 focus:text-white data-[highlighted]:bg-white/10 data-[highlighted]:text-white ${role === "Student" ? "border-white bg-white/5 font-semibold" : "border-transparent"}`}
                  onSelect={() => {
                    handleRoleSelect("Student");
                  }}
                >
                  <span>Student</span>
                </DropdownMenuItem>
                {isExec ? (
                  <DropdownMenuItem
                    className={`relative flex w-full cursor-pointer items-center justify-start rounded-sm border-y-0 border-r-0 border-l-4 border-solid px-3 py-2 text-left text-sm text-white outline-none transition-colors hover:bg-white/10 focus:bg-white/10 focus:text-white data-[highlighted]:bg-white/10 data-[highlighted]:text-white ${role === "Executive" ? "border-white bg-white/5 font-semibold" : "border-transparent"}`}
                    onSelect={() => {
                      handleRoleSelect("Executive");
                    }}
                  >
                    <span>Executive</span>
                  </DropdownMenuItem>
                ) : null}
                {isSU ? (
                  <DropdownMenuItem
                    className={`relative flex w-full cursor-pointer items-center justify-start rounded-sm border-y-0 border-r-0 border-l-4 border-solid px-3 py-2 text-left text-sm text-white outline-none transition-colors hover:bg-white/10 focus:bg-white/10 focus:text-white data-[highlighted]:bg-white/10 data-[highlighted]:text-white ${role === "Student Union" ? "border-white bg-white/5 font-semibold" : "border-transparent"}`}
                    onSelect={() => {
                      handleRoleSelect("Student Union");
                    }}
                  >
                    <span>Student Union</span>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator className="bg-white/30 my-2" />
              </div>
              <div className="space-y-2">
                <DropdownMenuItem
                  className="group flex items-center gap-3 rounded-full border border-white px-5 py-2.5 text-white transition-colors hover:bg-white hover:text-university-accent focus:bg-white focus:text-university-accent"
                  onSelect={() => {
                    navigate("/student/settings");
                  }}
                >
                  <User className="h-4 w-4 text-white transition-colors group-hover:text-university-accent group-focus:text-university-accent" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="group flex items-center gap-3 rounded-full border border-white px-5 py-2.5 text-white transition-colors hover:bg-white hover:text-university-accent focus:bg-white focus:text-university-accent"
                  onSelect={(e) => {
                    e.preventDefault();
                    logout();
                  }}
                >
                  <LogOut className="h-4 w-4 text-white transition-colors group-hover:text-university-accent group-focus:text-university-accent" />
                  <span>Log Out</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className={`md:hidden w-full overflow-hidden transition-[max-height] duration-300 ease-out motion-reduce:transition-none ${mobileSearchOpen ? "max-h-40" : "max-h-0"}`}>
        <div className={`border-t border-university-accent/20 px-4 py-3 sm:px-8 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${mobileSearchOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}>
          <div className="relative min-w-0 w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search clubs and events..."
              className="w-full rounded-full border-university-accent pl-10 focus:border-university-accent focus:ring-university-accent/20 focus-visible:border-university-accent focus-visible:ring-university-accent/20"
            />
          </div>
        </div>
      </div>
    </>
  );
}
