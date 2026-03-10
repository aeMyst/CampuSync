import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

import Navbar from "./components/common/NavBar";
import Home from "./pages/student/Home";
import GlobalCalendar from "./pages/student/GlobalCalendar";
import PersonalCalendar from "./pages/student/PersonalCalendar";
import Explore from "./pages/student/Explore";
import MyClubs from "./pages/student/MyClubs";

import Landing from "./pages/general/landing";
import Login from "./pages/general/login";
import Register from "./pages/general/register";
import About from "./pages/general/about";
import FAQ from "./pages/general/faq";

function AppContent() {
    const location = useLocation();

    const publicRoutes = ["/", "/login", "/register", "/about", "/faq"];
    const showNavbar = !publicRoutes.includes(location.pathname);

    return (
        <>
            {showNavbar && <Navbar />}

            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/about" element={<About />} />
                <Route path="/faq" element={<FAQ />} />

                <Route path="/home" element={<Home />} />
                <Route path="/global-calendar" element={<GlobalCalendar />} />
                <Route path="/my-calendar" element={<PersonalCalendar />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/my-clubs" element={<MyClubs />} />
            </Routes>
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;