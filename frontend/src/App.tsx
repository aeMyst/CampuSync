import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/student/Home";
import Navbar from "./components/common/NavBar";
import TopNav from "./components/common/TopNav";
import GlobalCalendar from "./pages/student/GlobalCalendar";
import PersonalCalendar from "./pages/student/PersonalCalendar";
import Explore from "./pages/student/Explore";
import MyClubs from "./pages/student/MyClubs";

function App() {
  return (
    <BrowserRouter>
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
