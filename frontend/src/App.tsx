import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/student/Home";
import Navbar from "./components/common/NavBar";
import GlobalCalendar from "./pages/student/GlobalCalendar";
import PersonalCalendar from "./pages/student/PersonalCalendar";
import Explore from "./pages/student/Explore";
import MyClubs from "./pages/student/MyClubs";

function App() {
  return (
    <BrowserRouter>
      <div className="flex">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/global-calendar" element={<GlobalCalendar />} />
            <Route path="/my-calendar" element={<PersonalCalendar />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/my-clubs" element={<MyClubs />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
