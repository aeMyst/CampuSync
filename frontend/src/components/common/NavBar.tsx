import { Calendar, ChevronRight, Globe, LayoutDashboard, MapPin, Search, Settings, X, Users } from "lucide-react";
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useRole } from "@/context/RoleContext";
import { getExecClubs, useUserMemberships } from "@/hooks/user/useUserMemberships";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

interface CalendarEvent {
  id: string;
  calendarID: string;
  title: string;
  startAt: string;
  endAt: string;
  location: string;
  club: string;
  date: Date;
}

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { canBeExec, canBeSU } = useRole();
  const { data: memberships } = useUserMemberships();

  const execClubs = memberships ? getExecClubs(memberships).map((m) => ({
    id: m.clubId,
    name: m.clubName,
    role: m.role === "CLUB_PRESIDENT" ? "President" : "Executive",
  })) : [];

  const closeMenu = () => setIsMenuOpen(false);

  // detects if a menu item is active or not
  const isActive = (path: string) => location.pathname === path;

  // styles based on if the item is selected or not
  const getLinkClass = (path: string) => {
    const baseClass =
      "flex items-center gap-3 text-left px-4 py-2.5 rounded-xl whitespace-nowrap w-full relative overflow-hidden transition-all duration-300 ease-out hover:translate-x-1 hover:scale-[1.02] active:scale-[0.98]";
    const activeClass = isActive(path)
      ? "bg-white text-university-accent shadow-md"
      : "hover:bg-white hover:text-university-accent hover:shadow-md";
    return `${baseClass} ${activeClass}`;
  };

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

  // // Role-based sections (example for Student Union roles)
  // const roleBasedSections: NavSection[] = [
  //   {
  //     title: "Student Union",
  //     items: [
  //       {
  //         label: "Student Union Dashboard",
  //         href: "/su/dashboard",
  //         icon: <Calendar size={20} color="white" />,
  //       },
  //       {
  //         label: "Student Union Settings",
  //         href: "/su/settings",
  //         icon: <Settings size={20} color="white" />,
  //       },
  //     ],
  //   },
  // ];

  // Mock upcoming events data
  const mockUpcomingEvents: CalendarEvent[] = [
    {
      id: "1",
      calendarID: "1",
      title: "Computer Science Club Meeting",
      startAt: "3:00 PM",
      endAt: "4:00 PM",
      location: "ENG 101",
      club: "CS Club",
      date: new Date(2026, 2, 9), // Today
    },
    {
      id: "2",
      calendarID: "1",
      title: "Basketball Game",
      startAt: "7:00 PM",
      endAt: "8:00 PM",
      location: "Gym A",
      club: "Sports Club",
      date: new Date(2026, 2, 9), // Today
    },
    {
      id: "3",
      calendarID: "1",
      title: "Basketball Game",
      startAt: "7:00 PM",
      endAt: "8:00 PM",
      location: "Gym A",
      club: "Sports Club",
      date: new Date(2026, 2, 9), // Today
    },
  ];

  // Mock executive member clubs data — replaced by live data from useUserMemberships
  // const mockExecutiveClubs: Club[] = [...]

  // Function to group events by relative date
  const groupEventsByDate = (events: CalendarEvent[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const groups: { [key: string]: CalendarEvent[] } = {};

    events.forEach((event) => {
      const eventDate = new Date(event.date);
      eventDate.setHours(0, 0, 0, 0);

      const diffTime = eventDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let groupKey: string;
      if (diffDays === 0) {
        groupKey = "Today";
      } else if (diffDays === 1) {
        groupKey = "Tomorrow";
      } else if (diffDays === 2) {
        groupKey = "Day After Tomorrow";
      } else {
        groupKey = eventDate.toLocaleDateString();
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(event);
    });

    return groups;
  };

  const groupedEvents = groupEventsByDate(mockUpcomingEvents);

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
              <span className="w-5 flex justify-center text-current">
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </Link>
          ))}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white border-opacity-20 transition-opacity duration-300"></div>

      {/* Upcoming Events Section */}
        <div className="mx-3 space-y-3 px-4 py-3 bg-white rounded-2xl transition-shadow duration-300 hover:shadow-lg">
          <h3 className="text-sm font-semibold text-university-accent uppercase tracking-wide">
            Upcoming Events
          </h3>
          <div className="space-y-3">
            {Object.entries(groupedEvents).map(([dateLabel, events]) => (
              <div key={dateLabel} className="space-y-2">
                <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                  {dateLabel}
                </h4>
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="cursor-pointer transition-all duration-200 ease-out hover:opacity-90 hover:translate-x-1 hover:bg-gray-50 -mx-2 px-2 py-1 rounded-lg"
                  >
                    <div className="text-university-accent text-sm font-bold">
                      {event.startAt}
                    </div>
                    <div className="text-gray-500 text-opacity-60 text-xs">
                      {event.title}
                    </div>
                    <div className="text-gray-400 text-xs flex items-center gap-1">
                      <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                      <span>{event.club}</span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="mx-4 border-t border-white border-opacity-20 transition-opacity duration-300"></div>

      {/* Main Navigation Items */}
      <div className="px-3 space-y-2">
        {mainNavigation.items.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            onClick={closeMenu}
            className={`group ${getLinkClass(item.href)}`}
          >
              <span className="w-5 flex justify-center text-current">
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Divider */}
        <div className="mx-4 border-t border-white border-opacity-20 transition-opacity duration-300"></div>

        {/* Executive Member Section */}
        {canBeExec && (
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
                <div className="text-gray-500 text-opacity-80 text-xs space-y-0.5">
                  <div className="text-gray-500 text-xs font-medium truncate">
                    {club.role}
                  </div>
                </div>
              </Link>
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
      {/* Mobile: arrow tab on edge, hover or click to open, hidden when nav is open */}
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

      {/* Mobile overlay - click to close */}
      <div
        role="presentation"
        onClick={closeMenu}
        className={`lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${
          isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isMenuOpen}
      />

      {/* Nav - sidebar on desktop, slide in tab on mobile */}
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
    </>
  );
};

export default Navbar;
