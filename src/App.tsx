import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Favorites from "@/pages/Favorites";
import History from "@/pages/History";
import Stats from "@/pages/Stats";
import WishingPool from "@/pages/WishingPool";
import WishWall from "@/pages/WishWall";
import Compare from "@/pages/Compare";
import BottomNav from "@/components/BottomNav";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/history" element={<History />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/wishing-pool" element={<WishingPool />} />
          <Route path="/wish-wall" element={<WishWall />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}
