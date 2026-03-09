import React from "react";
import { useLocation } from "react-router-dom";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";

const Navbar: React.FC = () => {
  // dynamic styling for selected nav menu item
  const location = useLocation();

  // detects if a menu item is active or not
  const isActive = (path: string) => location.pathname === path;

  // styles based on if the item is selected or not
  const getLinkClass = (path: string) => {
    const baseClass = "block w-full text-left px-4 py-2 rounded-md";
    const activeClass = isActive(path)
      ? "bg-white text-university-accent"
      : "hover:bg-white hover:text-university-accent";
    return `${baseClass} ${activeClass}`;
  };

  return (
    <nav className="h-full w-64 bg-university-accent text-white font-medium border-r shadow-sm shrink-0">
      <div className="p-4">
        <NavigationMenu className="w-full">
          <NavigationMenuList className="flex flex-col space-y-2 w-full">
            {/* Home Item */}
            <NavigationMenuItem className="w-full">
              <NavigationMenuLink href="/" className={getLinkClass("/")}>
                Home
              </NavigationMenuLink>
            </NavigationMenuItem>
            {/* Global Calendar Item */}
            <NavigationMenuItem className="w-full">
              <NavigationMenuLink
                href="/global-calendar"
                className={getLinkClass("/global-calendar")}
              >
                Global Calendar
              </NavigationMenuLink>
            </NavigationMenuItem>
            {/* Personal Calendar Item */}
            <NavigationMenuItem className="w-full">
              <NavigationMenuLink
                href="/my-calendar"
                className={getLinkClass("/my-calendar")}
              >
                My Calendar
              </NavigationMenuLink>
            </NavigationMenuItem>
            {/* Explore Item */}
            <NavigationMenuItem className="w-full">
              <NavigationMenuLink
                href="/explore"
                className={getLinkClass("/explore")}
              >
                Explore
              </NavigationMenuLink>
            </NavigationMenuItem>
            {/* My Clubs Item */}
            <NavigationMenuItem className="w-full">
              <NavigationMenuLink
                href="/my-clubs"
                className={getLinkClass("/my-clubs")}
              >
                My Clubs
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </nav>
  );
};

export default Navbar;
