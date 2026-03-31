import { Link, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../components/ui/select";

import campusyncLogo from "../../assets/campusync-logo.svg";
import faqIcon from "../../assets/info.svg";
import aboutIcon from "../../assets/book_open.svg";

// TODO: remove hard coded values
const universities = [
    { value: "uofc", label: "University of Calgary", domain: "@ucalgary.ca" },
    { value: "ualberta", label: "University of Alberta", domain: "@ualberta.ca" },
    { value: "ubc", label: "University of British Columbia", domain: "@ubc.ca" },
];

// TODO: remove hard coded values and adjust code to accommodate admin changes
export default function Register() {
    const navigate = useNavigate();

    const [selectedUniversity, setSelectedUniversity] = useState("uofc");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [emailPrefix, setEmailPrefix] = useState("");

    const selectedDomain = useMemo(() => {
        return (
            universities.find((school) => school.value === selectedUniversity)?.domain ??
            "@ucalgary.ca"
        );
    }, [selectedUniversity]);

    return (
        <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
            <div className="mb-6 flex shrink-0 justify-end gap-4">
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
                                <h2 className="mb-6 text-center text-3xl font-extrabold text-university-accent sm:text-4xl">
                                    Register
                                </h2>

                                <form className="space-y-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            University
                                        </Label>

                                        <Select value={selectedUniversity} onValueChange={setSelectedUniversity}>
                                            <SelectTrigger className="w-full h-12 border-2 border-[#4f7d68] bg-white focus:ring-0">
                                                <SelectValue placeholder="Select your university" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                {universities.map((school) => (
                                                    <SelectItem key={school.value} value={school.value}>
                                                        {school.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            First Name
                                        </Label>
                                        <Input
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className="h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            Last Name{" "}
                                            <span className="font-normal text-neutral-600">(optional)</span>
                                        </Label>
                                        <Input
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            className="h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            Student Email
                                        </Label>

                                        <div className="flex h-12 overflow-hidden rounded-md border-2 border-[#4f7d68] bg-white">
                                            <Input
                                                value={emailPrefix}
                                                onChange={(e) => setEmailPrefix(e.target.value)}
                                                placeholder="yourname"
                                                className="h-full flex-1 rounded-none border-0 shadow-none focus-visible:ring-0"
                                            />
                                            <div className="flex items-center border-l-2 border-[#4f7d68] bg-[#f3f3f3] px-3 text-sm font-semibold text-black sm:text-base">
                                                {selectedDomain}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            Student ID
                                        </Label>
                                        <Input
                                            placeholder="1234567"
                                            className="h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0"
                                        />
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

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">
                                            Confirm Password
                                        </Label>
                                        <Input
                                            type="password"
                                            className="h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0"
                                        />
                                    </div>

                                    <div className="text-right text-xs font-medium text-university-accent">
                                        <Link to="/university-request" className="hover:underline">
                                            Don&apos;t see your university? Submit a request here
                                        </Link>
                                    </div>

                                    <Button className="h-12 w-full bg-university-accent font-bold text-white hover:bg-[#e55f5a]">
                                        Register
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