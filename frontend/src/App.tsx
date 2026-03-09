import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Navbar from "./components/NavBar";
import GlobalCalendar from "./pages/GlobalCalendar";
import PersonalCalendar from "./pages/PersonalCalendar";
import Explore from "./pages/Explore";
import MyClubs from "./pages/MyClubs";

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
