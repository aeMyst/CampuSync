import { useState } from "react";
import axios from "axios";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

import aboutIcon from "@/assets/book_open.svg";
import campusyncLogo from "@/assets/campusync-logo.svg";
import faqIcon from "@/assets/info.svg";

const headerNavButtonClassName =
	"h-12 rounded-xl border-2 border-university-accent bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]";

const fieldClassName =
	"h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0";

/** Spring error json: `{ message }` or validation `{ message, errors: { field: msg } }` */
function getLoginErrorMessage(error: unknown): string {
	if (axios.isAxiosError(error)) {
		const data = error.response?.data;
		if (data && typeof data === "object") {
			const msg = (data as { message?: unknown }).message;
			if (typeof msg === "string" && msg.trim()) {
				return msg;
			}
			const errors = (data as { errors?: Record<string, string> }).errors;
			if (errors && typeof errors === "object") {
				const first = Object.values(errors)[0];
				if (typeof first === "string" && first.trim()) {
					return first;
				}
			}
		}
		if (error.message) {
			return error.message;
		}
	}
	if (error instanceof Error && error.message) {
		return error.message;
	}
	return "Something went wrong. Please try again.";
}

export default function Login() {
	const navigate = useNavigate();
	const { login } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setSubmitError(null);
		setIsSubmitting(true);
		try {
			await login({ email, password });
			navigate("/student/following");
		} catch (err) {
			setSubmitError(getLoginErrorMessage(err));
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
			<div className="mb-6 flex shrink-0 justify-end gap-4">
				<Button asChild variant="outline" className={headerNavButtonClassName}>
					<Link to="/about" className="flex items-center gap-2">
						<img src={aboutIcon} alt="" className="h-7 w-7" />
						About Us
					</Link>
				</Button>

				<Button asChild variant="outline" className={headerNavButtonClassName}>
					<Link to="/faq" className="flex items-center gap-2">
						<img src={faqIcon} alt="" className="h-7 w-7" />
						FAQ
					</Link>
				</Button>
			</div>

			<div className="flex flex-1 items-center justify-center">
				<div className="w-full max-w-[1250px] rounded-[30px] bg-university-accent px-6 py-10 sm:px-10 sm:py-14">
					<div className="mx-auto grid max-w-[1000px] items-center gap-10 md:grid-cols-2">
						<div className="flex flex-col items-center text-center">
							<div className="mb-8 flex justify-center">
								<img
									src={campusyncLogo}
									alt="Campusync"
									className="h-38 sm:h-48 md:h-62"
								/>
							</div>
						</div>

						<Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
							<CardContent className="px-6 py-7 sm:px-8">
								<h2
									id="login-heading"
									className="mb-6 text-center text-3xl font-extrabold text-university-accent sm:text-4xl"
								>
									Login
								</h2>

								<form
									className="space-y-5"
									aria-labelledby="login-heading"
									onSubmit={handleSubmit}
								>
									<div className="space-y-2">
										<Label
											htmlFor="login-email"
											className="text-sm font-bold text-university-accent"
										>
											Email
										</Label>
										<Input
											id="login-email"
											name="email"
											type="email"
											autoComplete="email"
											inputMode="email"
											value={email}
											onChange={(e) => {
												setEmail(e.target.value);
												setSubmitError(null);
											}}
											className={fieldClassName}
										/>
									</div>

									<div className="space-y-2">
										<Label
											htmlFor="login-password"
											className="text-sm font-bold text-university-accent"
										>
											Password
										</Label>
										<Input
											id="login-password"
											name="password"
											type="password"
											autoComplete="current-password"
											value={password}
											onChange={(e) => {
												setPassword(e.target.value);
												setSubmitError(null);
											}}
											className={fieldClassName}
										/>
									</div>

									{submitError ? (
										<Alert variant="destructive">
											<AlertCircle />
											<AlertDescription>{submitError}</AlertDescription>
										</Alert>
									) : null}

									<Button
										type="submit"
										disabled={isSubmitting}
										className="flex h-12 w-full items-center justify-center gap-2 bg-university-accent font-bold text-white hover:bg-[#e55f5a] disabled:opacity-70"
									>
										{isSubmitting ? (
											<>
												<Loader2
													className="h-4 w-4 shrink-0 animate-spin"
													aria-hidden
												/>
												<span>Signing in…</span>
											</>
										) : (
											"Sign In"
										)}
									</Button>
									<Button
										type="button"
										onClick={() => navigate("/")}
										className="h-12 w-full bg-university-accent font-bold text-white hover:bg-[#e55f5a]"
									>
										Back
									</Button>

									<div className="flex justify-between gap-4 text-xs font-medium text-university-accent">
										<Link to="/forgot-password" className="hover:underline">
											Forgot password?
										</Link>

										<Link
											to="/register"
											className="text-right hover:underline"
										>
											Not yet a member? Register here
										</Link>
									</div>
								</form>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
