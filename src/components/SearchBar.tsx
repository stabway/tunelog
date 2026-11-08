import { useLocation, useNavigate } from "react-router-dom";
import { toSearch } from "../lib/nav";
import { useSearchStore } from "../stores/searchStore";
import type { SearchTab } from "../types";

export default function SearchBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tab, setTab, query, setQuery, loading, runSearch } = useSearchStore();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    runSearch(q, tab);
    if (location.pathname !== "/search") navigate(toSearch(q));
  };

  const changeTab = (t: SearchTab) => {
    setTab(t);
    // auto-re-query when switching tabs on the search page
    if (location.pathname === "/search" && query.trim()) runSearch(query.trim(), t);
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <div className="tabs">
        {(["artist", "album", "track"] as SearchTab[]).map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? "tab active" : "tab"}
            onClick={() => changeTab(t)}
          >
            {t}s
          </button>
        ))}
      </div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search ${tab}s…`}
      />
      <button type="submit" disabled={loading}>
        {loading ? "…" : "Search"}
      </button>
    </form>
  );
}
