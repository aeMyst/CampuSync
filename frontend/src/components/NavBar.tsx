import React from "react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";

const Navbar: React.FC = () => {
  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-white border-r shadow-sm">
      <div className="p-4">
        <NavigationMenu>
          <NavigationMenuList className="flex flex-col space-y-2">
            <NavigationMenuItem>
              <NavigationMenuLink href="/global-calendar" className="block px-4 py-2 rounded-md hover:bg-gray-100">
                Global Calendar
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="/calendar" className="block px-4 py-2 rounded-md hover:bg-gray-100">
                Calendar
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="/following" className="block px-4 py-2 rounded-md hover:bg-gray-100">
                Following
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="/explore" className="block px-4 py-2 rounded-md hover:bg-gray-100">
                Explore
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="/my-clubs" className="block px-4 py-2 rounded-md hover:bg-gray-100">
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
