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

const Navbar: React.FC = () => {
  // dynamic styling for selected nav menu item
  const location = useLocation();

  // detects if a menu item is active or not
  const isActive = (path: string) => location.pathname === path;

  // styles based on if the item is selected or not
  const getLinkClass = (path: string) => {
    const baseClass =
      "flex items-center gap-3 w-full text-left px-4 py-3 rounded-md transition-colors";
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

  return (
    <nav className="fixed left-0 top-0 h-full w-80 bg-coral text-white font-medium border-r shadow-sm overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Calendar Items */}
        <NavigationMenu className="w-full">
          <NavigationMenuList className="flex flex-col space-y-2 w-full">
            {calendarNavigation.items.map((item) => (
              <NavigationMenuItem key={item.href} className="w-full">
                <NavigationMenuLink
                  href={item.href}
                  className={getLinkClass(item.href)}
                >
                  <div className="flex items-center w-full gap-3 px-3 py-2">
                    <span className="w-5 flex justify-center">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                  </div>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Divider */}
        <div className="border-t border-white border-opacity-20"></div>

        <NavigationMenu className="w-full">
          <NavigationMenuList className="flex flex-col space-y-2 w-full">
            {/* Main Navigation Items */}
            {mainNavigation.items.map((item) => (
              <NavigationMenuItem key={item.href} className="w-full">
                <NavigationMenuLink
                  href={item.href}
                  className={getLinkClass(item.href)}
                >
                  <div className="flex items-center w-full gap-3 px-3 py-2">
                    <span className="w-5 flex justify-center">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                  </div>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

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
