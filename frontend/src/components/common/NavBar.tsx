import { Calendar, ChevronRight, Clock, Globe, LayoutDashboard, MapPin, Search, Settings, X, Users } from "lucide-react";
import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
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

  const location = useLocation();
  const { canBeExec, canBeSU } = useRole();
  const { user } = useAuth();
  const { data: memberships } = useUserMemberships();
  const { data: allPendingClubs = [] } = useClubs({ status: "PENDING" });
  const { data: globalEvents = [] } = useGlobalCalendarEvents();

  const pendingClubs = allPendingClubs.filter(
    (c) => c.requestedUserId === user?.userId,
  );
  const pendingClubIds = new Set(pendingClubs.map((c) => c.id));

  const execClubs = memberships ? getExecClubs(memberships)
    .filter((m) => !pendingClubIds.has(m.clubId))
    .map((m) => ({
      id: m.clubId,
      name: m.clubName,
      role: m.role === "CLUB_PRESIDENT" ? "President" : "Executive",
    })) : [];

  const closeMenu = () => setIsMenuOpen(false);

  const isActive = (path: string) => location.pathname === path;

  const getLinkClass = (path: string) => {
    const baseClass =
      "flex items-center gap-3 text-left px-4 py-2.5 rounded-xl whitespace-nowrap w-full relative overflow-hidden transition-all duration-300 ease-out hover:translate-x-1 hover:scale-[1.02] active:scale-[0.98]";
    const activeClass = isActive(path)
      ? "bg-white text-university-accent shadow-md"
      : "hover:bg-white hover:text-university-accent hover:shadow-md";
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

      const diffDays = Math.ceil(
        (eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      );

      const groupKey =
        diffDays === 0 ? "Today"
        : diffDays === 1 ? "Tomorrow"
        : diffDays === 2 ? "Day After Tomorrow"
        : eventDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });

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
        icon: <Globe size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />,
      },
      {
        label: "Calendar",
        href: "/student/my-calendar",
        icon: <Calendar size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />,
      },
    ],
  };

  const mainNavigation: NavSection = {
    items: [
      {
        label: "Following",
        href: "/student/following",
        icon: <Users size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />,
      },
      {
        label: "Explore",
        href: "/student/explore",
        icon: <Search size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />,
      },
      {
        label: "My Clubs",
        href: "/student/my-clubs",
        icon: <MapPin size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />,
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

      {/* Calendar Items */}
      <div className="px-3 space-y-2">
        {calendarNavigation.items.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            onClick={closeMenu}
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
        <h3 className="text-sm font-semibold text-university-accent uppercase tracking-wide">
          Upcoming Events
        </h3>
        {upcomingEvents.length === 0 ? (
          <p className="text-xs text-gray-400">No upcoming events.</p>
        ) : (
          <div className="space-y-3">
            {Object.entries(groupedEvents).map(([dateLabel, events]) => (
              <div key={dateLabel} className="space-y-2">
                <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                  {dateLabel}
                </h4>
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
                      <div className="text-university-accent text-sm font-bold">
                        {event.start.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="text-gray-700 text-xs font-medium truncate">
                        {event.title}
                      </div>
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
            onClick={closeMenu}
            className={`group ${getLinkClass(item.href)}`}
          >
            <span className="w-5 flex justify-center text-current">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white border-opacity-20" />

      {/* Executive Member Section (includes pending club requests) */}
      {(canBeExec || pendingClubs.length > 0) && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white text-opacity-80 px-4 uppercase tracking-wide">
            Executive Member
          </h3>
          <div className="mx-3 space-y-2">
            {execClubs.map((club) => (
              <Link
                key={club.id}
                to={`/exec/club/${club.id}`}
                className="bg-white rounded-xl px-4 py-3 cursor-pointer h-20 flex flex-col justify-between transition-all duration-300 ease-out hover:bg-gray-50 hover:shadow-md hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div className="text-university-accent text-sm font-medium truncate">
                  {club.name}
                </div>
                <div className="text-gray-500 text-xs font-medium truncate">
                  {club.role}
                </div>
              </Link>
            ))}
            {pendingClubs.map((club) => (
              <div
                key={club.id}
                className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 h-20 flex flex-col justify-between"
              >
                <div className="flex items-center gap-1.5 text-amber-700 text-sm font-medium truncate">
                  <Clock size={13} className="shrink-0" />
                  <span className="truncate">{club.name}</span>
                </div>
                <div className="text-amber-600 text-xs">Pending SU approval</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Union Section */}
      {canBeSU && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white text-opacity-80 px-4 uppercase tracking-wide">
            Student Union
          </h3>
          <div className="mx-3 space-y-2">
            <Link
              to="/su/dashboard"
              onClick={closeMenu}
              className={`group ${getLinkClass("/su/dashboard")}`}
            >
              <span className="w-5 flex justify-center text-current">
                <LayoutDashboard size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />
              </span>
              <span className="text-sm">SU Dashboard</span>
            </Link>
            <Link
              to="/su/settings"
              onClick={closeMenu}
              className={`group ${getLinkClass("/su/settings")}`}
            >
              <span className="w-5 flex justify-center text-current">
                <Settings size={20} className="text-current transition-transform duration-300 group-hover:scale-110" />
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
        className={`lg:hidden fixed left-0 top-1/2 -translate-y-1/2 z-50 flex items-center justify-center w-8 h-16 rounded-r-xl bg-university-accent text-white shadow-lg transition-all duration-300 hover:w-10 hover:bg-university-accent/95 ${
          isMenuOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        aria-label="Open menu"
      >
        <ChevronRight size={20} />
      </button>

      {/* Mobile overlay */}
      <div
        role="presentation"
        onClick={closeMenu}
        className={`lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${
          isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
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