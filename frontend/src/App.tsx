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
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
