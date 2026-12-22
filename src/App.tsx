import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import AddToPlaylistModal from "./components/AddToPlaylistModal";
import ArtistDetail from "./components/ArtistDetail";
import AlbumDetail from "./components/AlbumDetail";
import PlayerBar from "./components/PlayerBar";
import SearchBar from "./components/SearchBar";
import ToastViewport from "./components/Toast";
import TrackDetail from "./components/TrackDetail";
import TopCharts from "./components/TopCharts";
import FavoritesPage from "./pages/FavoritesPage";
import GenrePage from "./pages/GenrePage";
import GenrePage from "./pages/GenrePage";
import HistoryPage from "./pages/HistoryPage";
import PlaylistPage from "./pages/PlaylistPage";
import PlaylistsPage from "./pages/PlaylistsPage";
import SearchPage from "./pages/SearchPage";
import { useSearchStore } from "./stores/searchStore";

export default function App() {
  const navigate = useNavigate();
  const resetSearch = useSearchStore((s) => s.reset);

  const goHome = () => {
    resetSearch();
    navigate("/charts");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="app">
      <header>
        <h1>
          <button className="logo-btn" onClick={goHome} title="Back to home">TuneLog</button>
        </h1>
        <nav>
          <NavLink to="/charts" className={({ isActive }) => (isActive ? "tab active" : "tab")}>Catalog</NavLink>
          <NavLink to="/playlists" className={({ isActive }) => (isActive ? "tab active" : "tab")}>Playlists</NavLink>
          <NavLink to="/favorites" className={({ isActive }) => (isActive ? "tab active" : "tab")}>Favorites</NavLink>
          <NavLink to="/history" className={({ isActive }) => (isActive ? "tab active" : "tab")}>History</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/charts" replace />} />
        <Route path="/charts" element={<><SearchBar /><TopCharts /></>} />
        <Route path="/search" element={<><SearchBar /><SearchPage /></>} />
        <Route path="/artist/:name" element={<ArtistDetail />} />
        <Route path="/album/:artist/:album" element={<AlbumDetail />} />
        <Route path="/track/:artist/:track" element={<TrackDetail />} />
        <Route path="/playlists" element={<PlaylistsPage />} />
        <Route path="/playlists/:id" element={<PlaylistPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/genre/:tag" element={<GenrePage />} />
        <Route path="/genre/:tag" element={<GenrePage />} />
        <Route path="*" element={<Navigate to="/charts" replace />} />
      </Routes>

      {/* mounted outside Routes: keeps playing across page transitions */}
      <PlayerBar />

      {/* global UI layer (Phase 3): add-to-playlist modal + toasts */}
      <AddToPlaylistModal />
      <ToastViewport />
    </div>
  );
}
