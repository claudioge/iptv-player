import "./index.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import Home from "./pages/Home";
import LiveTV from "./pages/LiveTV";
import Movies from "./pages/Movies";
import AddPlaylist from "./pages/AddPlaylist";

// Placeholder components for other routes to ensure the template is functional
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
    <h1 className="text-3xl font-bold mb-2">{title}</h1>
    <p className="text-muted-foreground">
      This section is coming soon in your IPTV Player.
    </p>
  </div>
);

const container = document.getElementById("root");

if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="live" element={<LiveTV />} />
            <Route path="movies" element={<Movies />} />
            <Route
              path="recents"
              element={<Placeholder title="Recently Viewed" />}
            />
            <Route
              path="search"
              element={<Placeholder title="Search Content" />}
            />
            <Route path="add-playlist" element={<AddPlaylist />} />
            <Route path="settings" element={<Placeholder title="Settings" />} />
          </Route>
        </Routes>
      </HashRouter>
    </React.StrictMode>,
  );
}
