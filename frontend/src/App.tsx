import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { RoleProvider, useRole } from "./context/RoleContext";
import { useEffect } from "react";

import Home from "./pages/student/Home";
import Navbar from "./components/common/NavBar";
import SUNavBar from "./components/su/NavBar";
import TopNav, { type UserRole } from "./components/common/TopNav";
import GlobalCalendar from "./pages/student/GlobalCalendar";
import PersonalCalendar from "./pages/student/PersonalCalendar";
import Explore from "./pages/student/Explore";
import MyClubs from "./pages/student/MyClubs";
import ClubProfile from "./pages/student/ClubProfile";
import Dashboard from "./pages/su/Dashboard";
import Settings from "./pages/su/Settings";

import Landing from "./pages/general/landing";
import Login from "./pages/general/login";
import Register from "./pages/general/register";
import About from "./pages/general/about";
import FAQ from "./pages/general/faq";

import AdminLayout from "./components/layout/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Activity from "./pages/admin/Activity";
import Universities from "./pages/admin/Universities";
import Domains from "./pages/admin/Domains";
import Requests from "./pages/admin/Requests";

function AppContent() {
    const location = useLocation();
    const navigate = useNavigate();
    const { role, setRole } = useRole();

    const publicRoutes = ["/", "/login", "/register", "/about", "/faq"];
    const isPublicRoute = publicRoutes.includes(location.pathname);
    const isAdminRoute = location.pathname.startsWith("/admin");

    useEffect(() => {
        if (isAdminRoute) return;

        if (location.pathname.startsWith("/su")) {
            setRole("Student Union");
            return;
        }

        if (location.pathname.startsWith("/exec")) {
            setRole("Executive");
            return;
        }

        if (location.pathname.startsWith("/student")) {
            setRole("Student");
        }
    }, [location.pathname]);

    const handleRoleChange = (nextRole: UserRole) => {
        setRole(nextRole);

        if (nextRole === "Student Union") {
            navigate("/su/dashboard");
            return;
        }

        navigate("/student/following");
    };

    if (isAdminRoute) {
        return (
            <Routes>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Navigate to="/admin/dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="activity" element={<Activity />} />
                    <Route path="universities" element={<Universities />} />
                    <Route path="domains" element={<Domains />} />
                    <Route path="requests" element={<Requests />} />
                </Route>
            </Routes>
        );
    }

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

    const ActiveNav = role === "Student Union" ? SUNavBar : Navbar;

    return (
        <div className="flex flex-col h-screen">
            <TopNav role={role} onRoleChange={handleRoleChange} />

            <div className="flex flex-1 overflow-hidden">
                <ActiveNav />
                <main className="flex-1 overflow-y-scroll overflow-x-hidden px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
                    <Routes>
                        <Route path="/student/following" element={<Home />} />
                        <Route path="/student/global-calendar" element={<GlobalCalendar />} />
                        <Route path="/student/my-calendar" element={<PersonalCalendar />} />
                        <Route path="/student/explore" element={<Explore />} />
                        <Route path="/student/my-clubs" element={<MyClubs />} />
                        <Route path="/student/club/:clubId" element={<ClubProfile />} />
                        <Route path="/su/dashboard" element={<Dashboard />} />
                        <Route path="/su/settings" element={<Settings />} />
                        <Route path="*" element={<Navigate to="/student/following" replace />} />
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