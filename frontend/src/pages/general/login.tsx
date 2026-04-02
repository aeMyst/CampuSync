import { Link, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

import campusyncLogo from "../../assets/campusync-logo.svg";
import faqIcon from "../../assets/info.svg";
import aboutIcon from "../../assets/book_open.svg";

// TODO: add integrated endpoints to login
export default function Login() {
    const navigate = useNavigate();

    return (
        <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
                <div className="flex justify-end gap-4 mb-6 flex-shrink-0">
                    <Button
                        asChild
                        variant="outline"
                        className="h-12 rounded-xl border-2 border-university-accent bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]"
                    >
                        <Link to="/about" className="flex items-center gap-2">
                            <img src={aboutIcon} alt="About icon" className="h-7 w-7" />
                            About Us
                        </Link>
                    </Button>

                    <Button
                        asChild
                        variant="outline"
                        className="h-12 rounded-xl border-2 border-university-accent bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]"
                    >
                        <Link to="/faq" className="flex items-center gap-2">
                            <img src={faqIcon} alt="FAQ icon" className="h-7 w-7" />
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
                                    alt="Campusync Logo"
                                    className="h-38 sm:h-48 md:h-62"
                                />
                            </div>
                        </div>

                        <Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
                            <CardContent className="px-6 py-7 sm:px-8">
                                <h2 className="mb-6 text-center text-3xl font-extrabold text-university-accent sm:text-4xl">
                                    Login
                                </h2>

                                <form className="space-y-5">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            Email
                                        </Label>
                                        <Input className="h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            Password
                                        </Label>
                                        <Input
                                            type="password"
                                            className="h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0"
                                        />
                                    </div>

                                    <Button className="h-12 w-full bg-university-accent font-bold text-white hover:bg-[#e55f5a]">
                                        Sign In
                                    </Button>
                                    <Button
                                        onClick={() => navigate("/")}
                                        className="h-12 w-full bg-university-accent font-bold text-white hover:bg-[#e55f5a]">
                                        Back
                                    </Button>

                                    <div className="flex justify-between gap-4 text-xs font-medium text-university-accent">
                                        <Link to="/forgot-password" className="hover:underline">
                                            Forgot password?
                                        </Link>

                                        <Link to="/register" className="text-right hover:underline">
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