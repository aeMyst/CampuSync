import { Loader2 } from "lucide-react";
import { Link, Navigate } from "react-router-dom";

import {
	CampusyncBrandBlock,
	MarketingTopNav,
	PUBLIC_CORAL_OUTER_GLOW,
	publicOutlineCtaClassName,
	publicPrimaryCtaClassName,
	PublicPageBackground,
} from "@/components/general/campusyncPublic";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

import userIcon from "@/assets/user.svg";
import registerIcon from "@/assets/person_check.svg";

const landingLogoClass =
	"h-40 w-auto max-w-[min(100%,480px)] sm:h-48 md:h-56 lg:h-[15rem] lg:max-w-[min(100%,560px)]";

// Large coral panel
const landingOuterPanelClass = cn(
	"w-full max-w-[min(94vw,1240px)] rounded-[2rem] bg-university-accent p-10 sm:rounded-[2.5rem] sm:p-12 md:p-14 lg:rounded-[2.75rem] lg:p-16",
	PUBLIC_CORAL_OUTER_GLOW,
);

// Inner white card
const landingCtaCardClass =
	"w-full max-w-[min(100%,640px)] rounded-2xl bg-white px-8 py-8 sm:rounded-[20px] sm:px-12 sm:py-10 md:max-w-[min(100%,720px)]";

// CTAs inside coral box
const landingOutlineCtaClass = cn(publicOutlineCtaClassName, "shadow-none hover:shadow-none active:shadow-none");
const landingPrimaryCtaClass = cn(publicPrimaryCtaClassName, "shadow-none hover:shadow-none active:shadow-none");

export default function Landing() {
	const { isLoading } = useAuth();

	// If there is a stored session, go straight into the app; ProtectedRoute shows loading until /users/me completes
	// Waiting only for `user` here allowed the marketing page to flash after reopening a tab when hydration lagged
	if (typeof window !== "undefined" && localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)) {
		return <Navigate to="/student/following" replace />;
	}

	if (isLoading) {
		return (
			<PublicPageBackground>
				<div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 overflow-hidden">
					<Loader2 className="h-10 w-10 animate-spin text-university-accent" aria-hidden />
					<p className="text-sm font-medium text-muted-foreground">Loading…</p>
				</div>
			</PublicPageBackground>
		);
	}

	return (
		<PublicPageBackground>
			<div className="mx-auto flex min-h-[100dvh] w-full max-w-[1400px] flex-col px-4 pt-3 sm:px-6 sm:pt-4 lg:px-8">
				<MarketingTopNav />

				<div className="flex flex-1 flex-col items-center justify-center py-6 sm:py-8 md:py-10">
					<div className={landingOuterPanelClass}>
						<div className="flex flex-col items-center gap-10 sm:gap-12 md:gap-14">
							<CampusyncBrandBlock
								align="center"
								logoClassName={landingLogoClass}
								showTagline
								tone="onCoral"
							/>

							<div className={landingCtaCardClass}>
								<h2 className="mb-6 text-center text-xl font-bold text-university-accent sm:mb-8 sm:text-2xl md:text-3xl">
									Begin your journey now!
								</h2>
								<div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
									<Button asChild variant="outline" className={landingOutlineCtaClass}>
										<Link to="/login" className="flex items-center justify-center gap-2">
											<img src={userIcon} alt="" className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-6" aria-hidden />
											Login
										</Link>
									</Button>
									<Button asChild className={landingPrimaryCtaClass}>
										<Link to="/register" className="relative flex items-center justify-center gap-2 overflow-hidden">
											<img
												src={registerIcon}
												alt=""
												className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
												aria-hidden
											/>
											Register
										</Link>
									</Button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</PublicPageBackground>
	);
}