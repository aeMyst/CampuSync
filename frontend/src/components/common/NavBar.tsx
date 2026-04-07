import { Calendar, ChevronRight, Globe, LayoutDashboard, MapPin, Search, Settings, X, Users, ChevronDown, ChevronUp } from "lucide-react";
import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useRole } from "@/context/RoleContext";
import { useAuth } from "@/context/AuthContext";
import { getExecClubs, useUserMemberships } from "@/hooks/user/useUserMemberships";
import { useClubs } from "@/hooks/club/useClubs";
import { useGlobalCalendarEvents } from "@/hooks/calendar/useGlobalCalendarEvents";
import type { GlobalCalendarEventExtended } from "@/hooks/calendar/useGlobalCalendarEvents";
import PostModal from "@/components/common/post/PostModal";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [postModalId, setPostModalId] = useState<string | null>(null);
  const [postModalOwnerName, setPostModalOwnerName] = useState<string | undefined>(undefined);
  const [showAllExec, setShowAllExec] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { canBeExec, canBeSU } = useRole();
  const { user, universityId, universityName } = useAuth();
  const { data: memberships } = useUserMemberships();
  const { data: allPendingClubs = [] } = useClubs({ universityId: universityId ?? undefined, status: "PENDING" });
  const { data: globalEvents = [] } = useGlobalCalendarEvents();

  const pendingClubs = allPendingClubs.filter((c) => c.requestedUserId === user?.userId);
  const pendingClubIds = new Set(pendingClubs.map((c) => c.id));

  const execClubs = memberships
    ? getExecClubs(memberships)
        .filter((m) => !pendingClubIds.has(m.clubId))
        .map((m) => ({
          id: m.clubId,
          name: m.clubName,
          role: m.role === "CLUB_PRESIDENT" ? "President" : "Executive",
        }))
    : [];

  const MAX_VISIBLE = 3;
  const allExecItems = [...execClubs, ...pendingClubs.map((c) => ({ ...c, isPending: true }))];
  const visibleExecItems = showAllExec ? allExecItems : allExecItems.slice(0, MAX_VISIBLE);
  const hasMore = allExecItems.length > MAX_VISIBLE;

  const closeMenu = () => setIsMenuOpen(false);
  const handleTabClick = (href: string) => {
    closeMenu();
    navigate(href, { state: { navReloadTs: Date.now() } });
  };

  const isActive = (path: string) => location.pathname === path;

  const getLinkClass = (path: string) => {
    const baseClass = "flex items-center gap-3 text-left px-4 py-2.5 rounded-xl whitespace-nowrap w-full relative overflow-hidden transition-all duration-300 ease-out hover:translate-x-1 hover:scale-[1.02] active:scale-[0.98]";
    const activeClass = isActive(path) ? "bg-white text-university-accent shadow-md" : "hover:bg-white hover:text-university-accent hover:shadow-md";
    return `${baseClass} ${activeClass}`;
  };

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return globalEvents
      .filter((e) => e.start >= now)
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .slice(0, 3);
  }, [globalEvents]);

  const groupedEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const groups: { [key: string]: typeof upcomingEvents } = {};
    upcomingEvents.forEach((event) => {
      const eventDate = new Date(event.start);
      eventDate.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const groupKey = diffDays === 0 ? "Today" : diffDays === 1 ? "Tomorrow" : diffDays === 2 ? "Day After Tomorrow" : eventDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(event);
    });
    return groups;
  }, [upcomingEvents]);

  const calendarNavigation: NavSection = {
    items: [
      {
        label: "Global Calendar",
        href: "/student/global-calendar",
        icon: (
          <Globe
            size={20}
            className="text-current transition-transform duration-300 group-hover:scale-110"
          />
        ),
      },
      {
        label: "Calendar",
        href: "/student/my-calendar",
        icon: (
          <Calendar
            size={20}
            className="text-current transition-transform duration-300 group-hover:scale-110"
          />
        ),
      },
    ],
  };

  const mainNavigation: NavSection = {
    items: [
      {
        label: "Following",
        href: "/student/following",
        icon: (
          <Users
            size={20}
            className="text-current transition-transform duration-300 group-hover:scale-110"
          />
        ),
      },
      {
        label: "Explore",
        href: "/student/explore",
        icon: (
          <Search
            size={20}
            className="text-current transition-transform duration-300 group-hover:scale-110"
          />
        ),
      },
      {
        label: "My Clubs",
        href: "/student/my-clubs",
        icon: (
          <MapPin
            size={20}
            className="text-current transition-transform duration-300 group-hover:scale-110"
          />
        ),
      },
    ],
  };

  const navContent = (
    <div className="relative py-3 space-y-4 pt-12 lg:pt-3">
      {/* Mobile close button */}
      <button
        type="button"
        onClick={closeMenu}
        className="lg:hidden absolute top-4 right-4 p-2 rounded-lg text-white/90 hover:bg-white/20 transition-colors"
        aria-label="Close menu"
      >
        <X size={24} />
      </button>

      {/* University name */}
      {universityName && (
        <div className="mx-3 px-4 py-3 rounded-xl bg-white/15">
          <div className="flex items-center gap-2">
            <Globe
              size={15}
              className="text-white/70 shrink-0"
            />
            <span className="text-white text-sm font-semibold leading-tight truncate">{universityName}</span>
          </div>
        </div>
      )}

      {/* Calendar Items */}
      <div className="px-3 space-y-2">
        {calendarNavigation.items.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            onClick={(e) => {
              e.preventDefault();
              handleTabClick(item.href);
            }}
            className={`group ${getLinkClass(item.href)}`}
          >
            <span className="w-5 flex justify-center text-current">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white border-opacity-20" />

      {/* Upcoming Events Section */}
      <div className="mx-3 space-y-3 px-4 py-3 bg-white rounded-2xl transition-shadow duration-300 hover:shadow-lg">
        <h3 className="text-sm font-semibold text-university-accent uppercase tracking-wide">Upcoming Events</h3>
        {upcomingEvents.length === 0 ? (
          <p className="text-xs text-gray-400">No upcoming events.</p>
        ) : (
          <div className="space-y-3">
            {Object.entries(groupedEvents).map(([dateLabel, events]) => (
              <div
                key={dateLabel}
                className="space-y-2"
              >
                <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide">{dateLabel}</h4>
                {events.map((event) => {
                  const ge = event as GlobalCalendarEventExtended;
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => {
                        setPostModalId(String(ge.postId));
                        setPostModalOwnerName(ge.ownerName);
                        closeMenu();
                      }}
                      className="w-full text-left cursor-pointer transition-all duration-200 ease-out hover:opacity-90 hover:translate-x-1 hover:bg-gray-50 -mx-2 px-2 py-1 rounded-lg"
                    >
                      <div className="text-university-accent text-sm font-bold">{event.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                      <div className="text-gray-700 text-xs font-medium truncate">{event.title}</div>
                      {ge.ownerName && (
                        <div className="text-gray-400 text-xs flex items-center gap-1">
                          <span className="w-1 h-1 bg-gray-400 rounded-full" />
                          <span>{ge.ownerName}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white border-opacity-20" />

      {/* Main Navigation Items */}
      <div className="px-3 space-y-2">
        {mainNavigation.items.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            onClick={(e) => {
              e.preventDefault();
              handleTabClick(item.href);
            }}
            className={`group ${getLinkClass(item.href)}`}
          >
            <span className="w-5 flex justify-center text-current">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white border-opacity-20" />

      {/* Executive Member Section */}
      {(canBeExec || pendingClubs.length > 0) && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-white text-opacity-80 px-4 uppercase tracking-wide">Executive Member</h3>
          <div className="px-3 space-y-1.5">
            {visibleExecItems.map((item: any) => {
              if (item.isPending) {
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-pending-subtle transition-all duration-300 ease-out"
                  >
                    <span className="text-pending-fg text-sm font-medium truncate flex items-center gap-2">{item.name}</span>
                    <span className="text-pending-fg text-xs bg-pending-subtle border border-pending-border rounded-full px-2 py-0.5 flex-shrink-0 whitespace-nowrap font-medium">Pending</span>
                  </div>
                );
              }
              return (
                <Link
                  key={item.id}
                  to={`/exec/club/${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleTabClick(`/exec/club/${item.id}`);
                  }}
                  className="group flex items-center bg-white justify-between gap-2 px-4 py-2.5 rounded-xl w-full transition-all duration-300 ease-out hover:translate-x-1 hover:scale-[1.02] active:scale-[0.98] hover:bg-white hover:shadow-md"
                >
                  <span className="text-sm text-university-accent font-medium truncate">{item.name}</span>
                  <span className="text-xs text-university-accent rounded-full px-2 py-0.5 flex-shrink-0 bg-university-accent/20 transition-colors">{item.role}</span>
                </Link>
              );
            })}

            {/* View all / Show less toggle */}
            {hasMore && (
              <button
                type="button"
                onClick={() => setShowAllExec((v) => !v)}
                className="flex items-center gap-2 px-4 py-2 text-xs text-white/60 hover:text-white transition-colors cursor-pointer w-full"
              >
                {showAllExec ? (
                  <>
                    <ChevronUp size={13} />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown size={13} />
                    View all {allExecItems.length - MAX_VISIBLE} more
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Student Union Section */}
      {canBeSU && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white text-opacity-80 px-4 uppercase tracking-wide">Student Union</h3>
          <div className="mx-3 space-y-2">
            <Link
              to="/su/dashboard"
              onClick={(e) => {
                e.preventDefault();
                handleTabClick("/su/dashboard");
              }}
              className={`group ${getLinkClass("/su/dashboard")}`}
            >
              <span className="w-5 flex justify-center text-current">
                <LayoutDashboard
                  size={20}
                  className="text-current transition-transform duration-300 group-hover:scale-110"
                />
              </span>
              <span className="text-sm">SU Dashboard</span>
            </Link>
            <Link
              to="/su/settings"
              onClick={(e) => {
                e.preventDefault();
                handleTabClick("/su/settings");
              }}
              className={`group ${getLinkClass("/su/settings")}`}
            >
              <span className="w-5 flex justify-center text-current">
                <Settings
                  size={20}
                  className="text-current transition-transform duration-300 group-hover:scale-110"
                />
              </span>
              <span className="text-sm">SU Settings</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile arrow tab */}
      <button
        type="button"
        onClick={() => setIsMenuOpen(true)}
        onMouseEnter={() => setIsMenuOpen(true)}
        className={`lg:hidden fixed left-0 top-1/2 -translate-y-1/2 z-50 flex items-center justify-center w-8 h-16 rounded-r-xl bg-university-accent text-white shadow-lg transition-all duration-300 hover:w-10 hover:bg-university-accent/95 ${isMenuOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
        aria-label="Open menu"
      >
        <ChevronRight size={20} />
      </button>

      {/* Mobile overlay */}
      <div
        role="presentation"
        onClick={closeMenu}
        className={`lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        aria-hidden={!isMenuOpen}
      />

      {/* Nav sidebar */}
      <nav
        onMouseLeave={closeMenu}
        className={`
          bg-university-accent text-white font-medium overflow-y-auto rounded-2xl shadow-lg transition-all duration-300
          fixed left-0 top-0 h-full w-72 z-40 transform ease-out
          lg:static lg:translate-x-0 lg:mx-6 lg:h-[calc(100%-1rem)] lg:w-64 lg:shrink-0 lg:border-r lg:hover:shadow-xl
          ${isMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {navContent}
      </nav>

      <PostModal
        postId={postModalId}
        ownerName={postModalOwnerName}
        onClose={() => {
          setPostModalId(null);
          setPostModalOwnerName(undefined);
        }}
      />
    </>
  );
};

export default Navbar;
