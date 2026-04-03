import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import {
	useResendRegistrationOtpMutation,
	useVerifyRegistrationEmailMutation,
} from "@/hooks/auth/useAuth";

import campusyncLogo from "@/assets/campusync-logo.svg";

const OTP_COOLDOWN_SECONDS = 60;
const fieldClassName = "h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0";

export default function VerifyEmailPage() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const verificationId = searchParams.get("id");

	const [otp, setOtp] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [resendMessage, setResendMessage] = useState<string | null>(null);
	const [countdown, setCountdown] = useState(OTP_COOLDOWN_SECONDS);

	// useRef rather than useState so updating the interval handle doesn't trigger a re-render,
	// and so the latest handle is always accessible inside the setInterval callback and cleanup.
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

	// Start countdown immediately — OTP was sent during registration.
	// Empty deps array is intentional: we only want this effect to run once on mount.
	useEffect(() => {
		if (countdown <= 0) return;
		intervalRef.current = setInterval(() => {
			setCountdown((prev) => {
				if (prev <= 1) {
					clearInterval(intervalRef.current!);
					return 0;
				}
				return prev - 1;
			});
		}, 1000);
		return () => clearInterval(intervalRef.current!);
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	const verifyMutation = useVerifyRegistrationEmailMutation();
	const resendMutation = useResendRegistrationOtpMutation();

	// Redirect to login if there is no verificationId in the URL
	useEffect(() => {
		if (!verificationId) {
			navigate("/login", { replace: true });
		}
	}, [verificationId, navigate]);

	if (!verificationId) return null;

	const handleVerify = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		try {
			await verifyMutation.mutateAsync({ verificationId, otpCode: otp });
			// Token is stored by the mutation's onSuccess. Force a full reload so that
			// AuthContext re-hydrates from localStorage and ProtectedRoute allows entry.
			window.location.assign("/student/following");
		} catch (err) {
			setError(getApiErrorMessage(err));
		}
	};

	const handleResend = async () => {
		setError(null);
		setResendMessage(null);
		try {
			const res = await resendMutation.mutateAsync({ verificationId });
			setResendMessage(res.message);
			// Tear down the existing interval and restart a fresh 60-second countdown.
			// Using intervalRef lets us clear the old timer without a stale closure.
			setCountdown(OTP_COOLDOWN_SECONDS);
			clearInterval(intervalRef.current!);
			intervalRef.current = setInterval(() => {
				setCountdown((prev) => {
					if (prev <= 1) {
						clearInterval(intervalRef.current!);
						return 0;
					}
					return prev - 1;
				});
			}, 1000);
		} catch (err) {
			setError(getApiErrorMessage(err));
		}
	};

	const resendDisabled = countdown > 0 || resendMutation.isPending;

	return (
		<div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
			<div className="flex flex-1 items-center justify-center">
				<div className="w-full max-w-[900px] rounded-[30px] bg-[#F2C57C] px-6 py-10 sm:px-10 sm:py-14">
					<div className="mx-auto grid max-w-[800px] items-center gap-10 md:grid-cols-2">
						{/* Left: logo */}
						<div className="flex flex-col items-center text-center">
							<div className="mb-6 flex justify-center">
								<img
									src={campusyncLogo}
									alt="CampuSync"
									className="h-38 sm:h-48"
								/>
							</div>
							<p className="text-sm font-semibold text-university-accent">
								Almost there! Check your email for a 6-digit verification code.
							</p>
						</div>

						{/* Right: OTP card */}
						<Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
							<CardContent className="px-6 py-7 sm:px-8">
								<form
									onSubmit={handleVerify}
									className="flex flex-col gap-5"
									aria-labelledby="verify-heading"
								>
									<h2
										id="verify-heading"
										className="text-center text-2xl font-extrabold text-university-accent sm:text-3xl"
									>
										Verify Your Email
									</h2>

									<p className="text-center text-sm text-muted-foreground">
										Enter the 6-digit code sent to your email. It expires in{" "}
										<strong>15 minutes</strong>.
									</p>

									{error && (
										<Alert variant="destructive">
											<AlertCircle className="h-4 w-4" />
											<AlertDescription>{error}</AlertDescription>
										</Alert>
									)}

									{resendMessage && (
										<Alert>
											<AlertDescription>{resendMessage}</AlertDescription>
										</Alert>
									)}

									<div className="flex flex-col gap-1.5">
										<Label htmlFor="otp">Verification Code</Label>
										<Input
											id="otp"
											type="text"
											inputMode="numeric"
											maxLength={6}
											value={otp}
											onChange={(e) =>
												setOtp(
													e.target.value
														.replace(/\D/g, "")
														.slice(0, 6)
												)
											}
											placeholder="123456"
											required
											autoComplete="one-time-code"
											className={`${fieldClassName} text-center font-mono text-lg tracking-widest`}
										/>
									</div>

									<Button
										type="submit"
										disabled={verifyMutation.isPending || otp.length !== 6}
										className="flex h-12 w-full items-center justify-center gap-2 bg-university-accent font-bold text-white hover:bg-[#e55f5a] disabled:opacity-70"
									>
										{verifyMutation.isPending ? (
											<>
												<Loader2
													className="h-4 w-4 shrink-0 animate-spin"
													aria-hidden
												/>
												<span>Verifying…</span>
											</>
										) : (
											"Verify Email"
										)}
									</Button>

									<Button
										type="button"
										variant="ghost"
										disabled={resendDisabled}
										onClick={handleResend}
										className="text-university-accent hover:text-university-accent/80 disabled:cursor-not-allowed disabled:opacity-50"
									>
										{resendMutation.isPending ? (
											<>
												<Loader2 className="mr-2 h-4 w-4 animate-spin" />
												Resending…
											</>
										) : countdown > 0 ? (
											`Resend in ${countdown}s`
										) : (
											"Resend Code"
										)}
									</Button>
								</form>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
