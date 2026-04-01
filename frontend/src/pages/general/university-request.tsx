import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { CheckCircle, X } from "lucide-react";
import ConfirmationModal from "../../components/ui/confirmation-modal";
import campusyncLogo from "../../assets/campusync-logo.svg";
import faqIcon from "../../assets/info.svg";
import aboutIcon from "../../assets/book_open.svg";

export default function UniversityRequest() {
    const navigate = useNavigate();
    const [universityName, setUniversityName] = useState("");
    const [emailDomain, setEmailDomain] = useState("");
    const [suName, setSuName] = useState("");
    const [suPrimaryEmail, setSuPrimaryEmail] = useState("");
    const [suRepEmail, setSuRepEmail] = useState("");
    const [showExitModal, setShowExitModal] = useState(false);

    const [errors, setErrors] = useState<Record<string, string>>({});

    const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    const isValidDomain = (v: string) => /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v) && !v.startsWith("@");

    function validate() {
        const e: Record<string, string> = {};
        if (!universityName.trim()) e.universityName = "University name is required.";
        if (!emailDomain.trim()) e.emailDomain = "Email domain is required.";
        else if (!isValidDomain(emailDomain)) e.emailDomain = "Enter a valid domain without @ (e.g. example.com).";
        if (!suName.trim()) e.suName = "Student union name is required.";
        if (!suPrimaryEmail.trim()) e.suPrimaryEmail = "Primary contact email is required.";
        else if (!isValidEmail(suPrimaryEmail)) e.suPrimaryEmail = "Enter a valid email address.";
        if (!suRepEmail.trim()) e.suRepEmail = "Representative contact email is required.";
        else if (!isValidEmail(suRepEmail)) e.suRepEmail = "Enter a valid email address.";
        return e;
    }

    function handleExit() {
        const isDirty = [universityName, emailDomain, suName, suPrimaryEmail, suRepEmail].some((v) => v.trim() !== "");
        if (isDirty) {
            setShowExitModal(true);
        } else {
            navigate("/register");
        }
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const errs = validate();
        setErrors(errs);
        if (Object.keys(errs).length > 0) return;
        // TODO: call POST /api/universities/createRequest
        console.log({ universityName, emailDomain, suName, suPrimaryEmail, suRepEmail });
    }

    return (
        <div className="min-h-screen w-full bg-university-accent pb-10">
            <div className="mx-auto max-w-[1500px] p-4 sm:p-6">
                {/* Top nav */}
                <div className="mb-6 flex shrink-0 items-center justify-between">
                    <img src={campusyncLogo} alt="CampuSync Logo" className="h-12 w-auto" />
                    <div className="flex gap-4">
                        <Button asChild variant="outline" className="h-12 rounded-xl border-2 border-white bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]">
                            <Link to="/about" className="flex items-center gap-2">
                                <img src={aboutIcon} alt="" className="h-5 w-5" />
                                About Us
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="h-12 rounded-xl border-2 border-white bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]">
                            <Link to="/faq" className="flex items-center gap-2">
                                <img src={faqIcon} alt="" className="h-5 w-5" />
                                FAQ
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Page title */}
                <h1 className="mb-8 text-center text-3xl font-extrabold text-white sm:text-4xl">
                    Register Your University
                </h1>

                {/* Form card */}
                <div className="flex justify-center">
                    <Card className="relative w-full max-w-[900px] rounded-2xl border-4 border-[#F2C57C] bg-white shadow-md">
                        <CardContent className="px-6 py-8 sm:px-10">
                            <button type="button" onClick={handleExit} className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                            {/* TODO: on submit call POST /api/universities/createRequest
                                 body: { universityName, emailDomain, suName, suPrimaryContactEmail, suRepContactEmail } */}
                            <form className="space-y-5" onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">University Name <span className="text-red-500">*</span></Label>
                                        <Input value={universityName} onChange={(e) => setUniversityName(e.target.value)} placeholder="University of Example" className={`h-12 border-2 bg-white focus-visible:ring-0 ${errors.universityName ? "border-red-500" : "border-university-accent"}`} />
                                        {errors.universityName && <p className="text-xs text-red-500">{errors.universityName}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-university-accent">Email Domain <span className="text-red-500">*</span></Label>
                                        {/* stored without @ prefix e.g. "ucalgary.ca" */}
                                        <Input value={emailDomain} onChange={(e) => setEmailDomain(e.target.value)} placeholder="example.com" className={`h-12 border-2 bg-white focus-visible:ring-0 ${errors.emailDomain ? "border-red-500" : "border-university-accent"}`} />
                                        {errors.emailDomain && <p className="text-xs text-red-500">{errors.emailDomain}</p>}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-university-accent">Student Union Name <span className="text-red-500">*</span></Label>
                                    <Input value={suName} onChange={(e) => setSuName(e.target.value)} placeholder="Example Student Union" className={`h-12 border-2 bg-white focus-visible:ring-0 ${errors.suName ? "border-red-500" : "border-university-accent"}`} />
                                    {errors.suName && <p className="text-xs text-red-500">{errors.suName}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-university-accent">Student Union Primary Contact Email <span className="text-red-500">*</span></Label>
                                    <Input value={suPrimaryEmail} onChange={(e) => setSuPrimaryEmail(e.target.value)} placeholder="su@example.com" className={`h-12 border-2 bg-white focus-visible:ring-0 ${errors.suPrimaryEmail ? "border-red-500" : "border-university-accent"}`} />
                                    {errors.suPrimaryEmail && <p className="text-xs text-red-500">{errors.suPrimaryEmail}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-university-accent">Student Union Representative Contact Email <span className="text-red-500">*</span></Label>
                                    <Input value={suRepEmail} onChange={(e) => setSuRepEmail(e.target.value)} placeholder="su.rep@example.com" className={`h-12 border-2 bg-white focus-visible:ring-0 ${errors.suRepEmail ? "border-red-500" : "border-university-accent"}`} />
                                    {errors.suRepEmail && <p className="text-xs text-red-500">{errors.suRepEmail}</p>}
                                </div>

                                <Button type="submit" className="h-12 w-full bg-[#4f7d68] font-bold text-white hover:bg-[#3d6352]">
                                    <CheckCircle className="mr-2 h-5 w-5" />
                                    SUBMIT
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <ConfirmationModal
                open={showExitModal}
                title="Leave this page?"
                message="Any information you've entered will be lost. You will be returned to the register page."
                confirmLabel="Leave"
                cancelLabel="Stay"
                variant="danger"
                onConfirm={() => navigate("/register")}
                onCancel={() => setShowExitModal(false)}
            />
        </div>
    );
}
