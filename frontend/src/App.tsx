import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/student/Home";
import Navbar from "./components/common/NavBar";
import TopNav from "./components/common/TopNav";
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
function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col h-screen">
        {/*TopNav */}
        <TopNav />

        {/* Sidebar + Main content */}
        <div className="flex flex-1 pl-6 overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-auto px-20">
            <Routes>
              <Route path="/student/following" element={<Home />} />
              <Route path="/student/global-calendar" element={<GlobalCalendar />} />
              <Route path="/student/my-calendar" element={<PersonalCalendar />} />
              <Route path="/student/explore" element={<Explore />} />
              <Route path="/student/my-clubs" element={<MyClubs />} />
            </Routes>
          </main>
      <div className="flex">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/student/following" element={<Home />} />
            <Route
              path="/student/global-calendar"
              element={<GlobalCalendar />}
            />
            <Route path="/student/my-calendar" element={<PersonalCalendar />} />
            <Route path="/student/explore" element={<Explore />} />
            <Route path="/student/my-clubs" element={<MyClubs />} />
          </Routes>
        </div>
      </div>
      <div className="flex flex-col h-screen">
        {/*TopNav */}
        <TopNav />

        {/* Sidebar + Main content */}
        <div className="flex flex-1 overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-auto p-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/global-calendar" element={<GlobalCalendar />} />
              <Route path="/my-calendar" element={<PersonalCalendar />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/my-clubs" element={<MyClubs />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
