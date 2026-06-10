import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import Home from "@/pages/Home";
import Favorites from "@/pages/Favorites";
import History from "@/pages/History";
import Stats from "@/pages/Stats";
import WishingPool from "@/pages/WishingPool";
import WishWall from "@/pages/WishWall";
import Compare from "@/pages/Compare";
import FortuneEncyclopedia from "@/pages/FortuneEncyclopedia";
import BottomNav from "@/components/BottomNav";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";
import Toast from "@/components/Toast";
import useSoundStore from "@/stores/useSoundStore";
import useFortuneStore from "@/stores/useFortuneStore";
import useThemeStore from "@/stores/useThemeStore";

export default function App() {
  const { initSound } = useSoundStore();
  const { loadFavorites, checkStatsNewTip } = useFortuneStore();
  const initTheme = useThemeStore(state => state.initTheme);

  useEffect(() => {
    initTheme();
    initSound();
    loadFavorites();
    checkStatsNewTip();
  }, [initTheme, initSound, loadFavorites, checkStatsNewTip]);

  return (
    <Router>
      <div className="min-h-screen">
        <ThemeToggle />
        <SoundToggle />
        <Toast />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/history" element={<History />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/wishing-pool" element={<WishingPool />} />
          <Route path="/wish-wall" element={<WishWall />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/encyclopedia" element={<FortuneEncyclopedia />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}
