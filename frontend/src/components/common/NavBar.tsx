import React from "react";
import { useLocation } from "react-router-dom";
import { Globe, Calendar, Users, Search, MapPin, Settings } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";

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

interface Club {
  id: string;
  name: string;
  role: string;
}

const Navbar: React.FC = () => {
  // dynamic styling for selected nav menu item
  const location = useLocation();

  // detects if a menu item is active or not
  const isActive = (path: string) => location.pathname === path;

  // styles based on if the item is selected or not
  const getLinkClass = (path: string) => {
    const baseClass =
      "flex items-center gap-2 w-full text-left px-3 py-2 rounded-md transition-colors";
    const activeClass = isActive(path)
      ? "bg-white text-coral"
      : "text-white hover:bg-white hover:bg-opacity-10";
    return `${baseClass} ${activeClass}`;
  };

  const calendarNavigation: NavSection = {
    items: [
      {
        label: "Global Calendar",
        href: "/student/global-calendar",
        icon: <Globe size={20} color="white" />,
      },
      {
        label: "Calendar",
        href: "/student/my-calendar",
        icon: <Calendar size={20} color="white" />,
      },
    ],
  };
  const mainNavigation: NavSection = {
    items: [
      {
        label: "Following",
        href: "/student/following",
        icon: <Users size={20} color="white" />,
      },
      {
        label: "Explore",
        href: "/student/explore",
        icon: <Search size={20} color="white" />,
      },
      {
        label: "My Clubs",
        href: "/student/my-clubs",
        icon: <MapPin size={20} color="white" />,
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
  ];

  // Mock executive member clubs data
  const mockExecutiveClubs: Club[] = [
    {
      id: "1",
      name: "Computer Science Club",
      role: "President",
    },
    {
      id: "2",
      name: "Debate Society",
      role: "Vice President",
    },
  ];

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

  return (
    <nav className="left-0 top-0 m-2 h-[calc(100vh-1rem)] w-80 bg-coral text-white font-medium border-r shadow-sm overflow-y-auto rounded-2xl">
      <div className="p-3 space-y-4">
        {/* Calendar Items */}
        <NavigationMenu className="w-full">
          <NavigationMenuList className="flex flex-col space-y-2 w-full">
            {calendarNavigation.items.map((item) => (
              <NavigationMenuItem key={item.href} className="w-full">
                <NavigationMenuLink
                  href={item.href}
                  className={getLinkClass(item.href)}
                >
                  <div className="flex items-center w-full gap-2 px-2 py-1">
                    <span className="w-4 flex justify-center">{item.icon}</span>
                    <span className="flex-1 text-sm">{item.label}</span>
                  </div>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Divider */}
        <div className="border-t border-white border-opacity-20"></div>

        {/* Upcoming Events Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white text-opacity-80 px-3 py-1 uppercase tracking-wide">
            Upcoming Events
          </h3>
        </div>
        <div className="space-y-2">
          {Object.entries(groupedEvents).map(([dateLabel, events]) => (
            <div key={dateLabel} className="space-y-1">
              <h4 className="text-xs font-medium text-white text-opacity-60 px-3 uppercase tracking-wide">
                {dateLabel}
              </h4>
              {events.map((event) => (
                <div
                  key={event.id}
                  className="mx-3 bg-white bg-opacity-10 rounded-lg p-2 border border-white border-opacity-20 hover:bg-opacity-20 transition-colors cursor-pointer"
                >
                  <div className="text-gray-500 text-sm font-medium mb-1">
                    {event.title}
                  </div>
                  <div className="text-gray-500 text-opacity-80 text-xs space-y-0.5">
                    <div className="flex items-center gap-1">
                      <Calendar size={10} />
                      <span>
                        {event.startAt} - {event.endAt}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={10} />
                      <span>{event.location}</span>
                    </div>
                    <div className="text-coral text-xs font-medium">
                      {event.club}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-white border-opacity-20"></div>

        {/* Calendar Items */}
        <NavigationMenu className="w-full">
          <NavigationMenuList className="flex flex-col space-y-2 w-full">
            {mainNavigation.items.map((item) => (
              <NavigationMenuItem key={item.href} className="w-full">
                <NavigationMenuLink
                  href={item.href}
                  className={getLinkClass(item.href)}
                >
                  <div className="flex items-center w-full gap-2 px-2 py-1">
                    <span className="w-4 flex justify-center">{item.icon}</span>
                    <span className="flex-1 text-sm">{item.label}</span>
                  </div>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Divider */}
        <div className="border-t border-white border-opacity-20"></div>

        {/* Executive Member Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white text-opacity-80 px-3 py-1 uppercase tracking-wide">
            Executive Member
          </h3>
          <div className="space-y-2">
            {mockExecutiveClubs.map((club) => (
              <div
                key={club.id}
                className="mx-3 bg-white bg-opacity-10 rounded-lg p-2 border border-white border-opacity-20 hover:bg-opacity-20 transition-colors cursor-pointer"
              >
                <div className="text-coral text-sm font-medium mb-1">
                  {club.name}
                </div>
                <div className="text-gray-500 text-opacity-80 text-xs space-y-0.5">
                  <div className="text-gray-500 text-xs font-medium">
                    {club.role}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users size={10} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white border-opacity-20"></div>

        {/* Role-Based Sections */}
        {/* {roleBasedSections.map((section, idx) => (
          <div key={idx}>
            {section.title && (
              <h3 className="text-sm font-semibold text-white text-opacity-80 px-4 py-2 uppercase tracking-wide">
                {section.title}
              </h3>
            )}
            <NavigationMenu className="w-full">
              <NavigationMenuList className="flex flex-col space-y-2 w-full">
                {section.items.map((item) => (
                  <NavigationMenuItem key={item.href} className="w-full">
                    <NavigationMenuLink
                      href={item.href}
                      className={`${getLinkClass(item.href)} flex items-center gap-3 w-full px-3 py-2`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        ))} */}
      </div>
    </nav>
  );
};

export default Navbar;
