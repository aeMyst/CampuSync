import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import campusyncLogo from "../../assets/campusync-logo.svg";
import faqIcon from "../../assets/info.svg";
import aboutIcon from "../../assets/book_open.svg";

export default function UniversityRequest() {
    return (
        <div className="min-h-screen w-full bg-university-accent">
            <div className="mx-auto flex max-w-[1500px] flex-col p-4 sm:p-6">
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
                <div className="flex flex-1 justify-center">
                    <Card className="w-full max-w-[600px] rounded-2xl border-4 border-[#F2C57C] bg-white shadow-md">
                        <CardContent className="px-6 py-8 sm:px-10">
                            <p className="text-center text-gray-400">Form fields coming soon</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
