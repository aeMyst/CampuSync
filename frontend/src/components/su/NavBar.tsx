import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Settings } from "lucide-react";
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
} from "@/components/ui/navigation-menu";

interface NavItem {
	label: string;
	href: string;
	icon: React.ReactNode;
}

export default function SUNavBar() {
	const location = useLocation();
	const navigate = useNavigate();
	const handleTabClick = (href: string) => {
		navigate(href, { state: { navReloadTs: Date.now() } });
	};

	// detects if a menu item is active or not
	const isActive = (path: string) => location.pathname === path;

	// styles based on if the item is selected or not
	const getLinkClass = (path: string) => {
		const baseClass =
			"flex items-center gap-2 w-full text-left px-3 py-2 rounded-md transition-colors";
		const activeClass = isActive(path)
			? "bg-white text-university-accent"
			: "hover:bg-white hover:text-university-accent";
		return `${baseClass} ${activeClass}`;
	};

	const navigation: NavItem[] = [
		{
			label: "Dashboard",
			href: "/su/dashboard",
			icon: <LayoutDashboard size={20} className="text-current" />,
		},
		{
			label: "Settings",
			href: "/su/settings",
			icon: <Settings size={20} className="text-current" />,
		},
	];

	return (
		<nav className="left-0 top-0 mx-6 h-[calc(100%-1rem)] w-60 bg-university-accent text-white font-medium border-r shadow-sm overflow-y-auto rounded-2xl">
			<div className="p-3 space-y-4">
				<div className="px-3 pt-1">
					<h2 className="text-sm font-semibold uppercase tracking-wide text-white/80">
						Student Union
					</h2>
				</div>

				<div className="border-t border-white border-opacity-20"></div>

				<NavigationMenu className="w-full justify-start">
					<NavigationMenuList className="flex flex-col space-y-2 !w-full">
						{navigation.map((item) => (
							<NavigationMenuItem key={item.href} className="w-full">
								<NavigationMenuLink asChild>
									<Link
										to={item.href}
										onClick={(e) => {
											e.preventDefault();
											handleTabClick(item.href);
										}}
										className={getLinkClass(item.href)}
									>
										<span className="w-4 flex justify-center text-current">
											{item.icon}
										</span>
										<span className="flex-1 text-sm">{item.label}</span>
									</Link>
								</NavigationMenuLink>
							</NavigationMenuItem>
						))}
					</NavigationMenuList>
				</NavigationMenu>
			</div>
		</nav>
	);
}
