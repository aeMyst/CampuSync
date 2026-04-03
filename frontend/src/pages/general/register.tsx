import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import { useApprovedUniversities } from "@/hooks/university/useApprovedUniversities";
import { UserRole } from "@/types/user";

import campusyncLogo from "@/assets/campusync-logo.svg";
import faqIcon from "@/assets/info.svg";
import aboutIcon from "@/assets/book_open.svg";

// TODO: remove hard coded values and adjust code to accommodate admin changes
const headerNavButtonClassName =
	"h-12 rounded-xl border-2 border-university-accent bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]";

const fieldClassName =
	"h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0";

export default function Register() {
	const navigate = useNavigate();
	const { register } = useAuth();

	const {
		data: universities = [],
		isLoading: universitiesLoading,
		isError: universitiesError,
	} = useApprovedUniversities();

	const [selectedUniversity, setSelectedUniversity] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [emailPrefix, setEmailPrefix] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	useEffect(() => {
		if (universities.length > 0 && !selectedUniversity) {
			setSelectedUniversity(universities[0].id);
		}
	}, [universities, selectedUniversity]);

	const selectedDomain = useMemo(() => {
		const found = universities.find((u) => u.id === selectedUniversity);
		return found ? `@${found.emailDomain}` : "";
	}, [selectedUniversity, universities]);

	const fullEmail = useMemo(() => {
		const local = emailPrefix.trim().toLowerCase();
		const domain = selectedDomain.toLowerCase();
		return local ? `${local}${domain}` : "";
	}, [emailPrefix, selectedDomain]);

	const clearSubmitError = () => setSubmitError(null);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setSubmitError(null);

		if (!firstName.trim()) {
			setSubmitError("Please enter your first name.");
			return;
		}
		if (!fullEmail) {
			setSubmitError("Please enter your student email.");
			return;
		}
		if (password.length < 8) {
			setSubmitError("Password must be at least 8 characters.");
			return;
		}
		if (password !== confirmPassword) {
			setSubmitError("Passwords do not match.");
			return;
		}

		setIsSubmitting(true);
		try {
			const profile = await register({
				firstName: firstName.trim(),
				lastName: lastName.trim() || null,
				email: fullEmail,
				password,
			});
			navigate(
				profile.role === UserRole.ADMIN
					? "/admin/dashboard"
					: "/student/following"
			);
		} catch (err) {
			setSubmitError(getApiErrorMessage(err));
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
				<div className="w-full max-w-[1250px] rounded-[30px] bg-[#F2C57C] px-6 py-10 sm:px-10 sm:py-14">
					<div className="mx-auto grid max-w-[1050px] items-center gap-10 md:grid-cols-2">
						<div className="flex flex-col items-center text-center">
							<div className="mb-8 flex justify-center">
								<img
									src={campusyncLogo}
									alt="Campusync Logo"
									className="h-38 sm:h-48 md:h-62"
								/>
							</div>
						</div>

						<Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
							<CardContent className="px-6 py-7 sm:px-8">
								<h2
									id="register-heading"
									className="mb-6 text-center text-3xl font-extrabold text-university-accent sm:text-4xl"
								>
									Register
								</h2>

								<form
									className="space-y-4"
									aria-labelledby="register-heading"
									onSubmit={handleSubmit}
								>
									<div className="space-y-2">
										<Label className="text-sm font-bold text-university-accent">
											University
										</Label>

										<Select
											value={selectedUniversity}
										disabled={universitiesLoading}
										onValueChange={(v) => {
											setSelectedUniversity(v);
											clearSubmitError();
										}}
									>
										<SelectTrigger className="h-12 w-full border-2 border-[#4f7d68] bg-white focus:ring-0">
											<SelectValue placeholder={universitiesLoading ? "Loading universities…" : "Select your university"} />
										</SelectTrigger>

										<SelectContent>
											{universities.map((u) => (
												<SelectItem key={u.id} value={u.id}>
													{u.universityName}
												</SelectItem>
											))}
										</SelectContent>
									</Select>

									{universitiesError && (
										<p className="text-xs text-red-600">
											Failed to load universities. Please refresh and try again.
										</p>
									)}
									</div>

									<div className="space-y-2">
										<Label className="text-sm font-bold text-university-accent">
											First Name
										</Label>
										<Input
											value={firstName}
											onChange={(e) => {
												setFirstName(e.target.value);
												clearSubmitError();
											}}
											autoComplete="given-name"
											className={fieldClassName}
										/>
									</div>

									<div className="space-y-2">
										<Label className="text-sm font-bold text-university-accent">
											Last Name{" "}
											<span className="font-normal text-neutral-600">
												(optional)
											</span>
										</Label>
										<Input
											value={lastName}
											onChange={(e) => {
												setLastName(e.target.value);
												clearSubmitError();
											}}
											autoComplete="family-name"
											className={fieldClassName}
										/>
									</div>

									<div className="space-y-2">
										<Label className="text-sm font-bold text-university-accent">
											Student Email
										</Label>

										<div className="flex h-12 overflow-hidden rounded-md border-2 border-[#4f7d68] bg-white">
											<Input
												value={emailPrefix}
												onChange={(e) => {
													setEmailPrefix(e.target.value);
													clearSubmitError();
												}}
												placeholder="yourname"
												autoComplete="off"
												inputMode="email"
												className="h-full flex-1 rounded-none border-0 shadow-none focus-visible:ring-0"
											/>
											<div className="flex items-center border-l-2 border-[#4f7d68] bg-[#f3f3f3] px-3 text-sm font-semibold text-black sm:text-base">
												{selectedDomain}
											</div>
										</div>
									</div>

									<div className="space-y-2">
										<Label className="text-sm font-bold text-university-accent">
											Password
										</Label>
										<Input
											type="password"
											value={password}
											onChange={(e) => {
												setPassword(e.target.value);
												clearSubmitError();
											}}
											autoComplete="new-password"
											className={fieldClassName}
										/>
									</div>

									<div className="space-y-2">
										<Label className="text-sm font-bold text-university-accent">
											Confirm Password
										</Label>
										<Input
											type="password"
											value={confirmPassword}
											onChange={(e) => {
												setConfirmPassword(e.target.value);
												clearSubmitError();
											}}
											autoComplete="new-password"
											className={fieldClassName}
										/>
									</div>

									<div className="text-right text-xs font-medium text-university-accent">
										<Link to="/university-request" className="hover:underline">
											Don&apos;t see your university? Submit a request here
										</Link>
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
												<span>Creating account…</span>
											</>
										) : (
											"Register"
										)}
									</Button>

									<Button
										type="button"
										onClick={() => navigate("/")}
										className="h-12 w-full bg-university-accent font-bold text-white hover:bg-[#e55f5a]"
									>
										Back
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
