import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { RoleProvider } from "./context/RoleContext";

import Home from "./pages/student/Home";
import Navbar from "./components/common/NavBar";
import TopNav from "./components/common/TopNav";
import GlobalCalendar from "./pages/student/GlobalCalendar";
import PersonalCalendar from "./pages/student/PersonalCalendar";
import Explore from "./pages/student/Explore";
import MyClubs from "./pages/student/MyClubs";
import ClubProfile from "./pages/student/ClubProfile";

import Landing from "./pages/general/landing";
import Login from "./pages/general/login";
import Register from "./pages/general/register";
import About from "./pages/general/about";
import FAQ from "./pages/general/faq";

function AppContent() {
    const location = useLocation();

    const publicRoutes = ["/", "/login", "/register", "/about", "/faq"];
    const isPublicRoute = publicRoutes.includes(location.pathname);

    if (isPublicRoute) {
        return (
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/about" element={<About />} />
                <Route path="/faq" element={<FAQ />} />
            </Routes>
        );
    }

    return (
        <div className="flex flex-col h-screen">
            <TopNav />

            <div className="flex flex-1 overflow-hidden">
                <Navbar />
                <main className="flex-1 overflow-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
                    <Routes>
                        <Route path="/student/following" element={<Home />} />
                        <Route path="/student/global-calendar" element={<GlobalCalendar />} />
                        <Route path="/student/my-calendar" element={<PersonalCalendar />} />
                        <Route path="/student/explore" element={<Explore />} />
                        <Route path="/student/my-clubs" element={<MyClubs />} />
                        <Route path="/student/club/:clubId" element={<ClubProfile />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <RoleProvider>
                <AppContent />
            </RoleProvider>
        </BrowserRouter>
    );
}

export default App;