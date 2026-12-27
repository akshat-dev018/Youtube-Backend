import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Menu,
  Search,
  X,
  Upload,
  Sun,
  Moon,
  LogOut,
  User,
  LayoutDashboard,
  Play,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { getInitials } from "../utils/format";

export default function Navbar({ onToggleSidebar }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/");
    }
  };

  const handleClear = () => {
    setQuery("");
    navigate("/");
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    showToast("Signed out successfully", "info");
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="icon-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={21} />
        </button>
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Play size={14} fill="currentColor" strokeWidth={0} />
          </span>
          <span>StreamTube</span>
        </Link>
      </div>

      <form className="navbar-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search videos, channels, categories, or #tags..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search videos"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
        <button type="submit" className="search-submit" aria-label="Search">
          <Search size={18} />
        </button>
      </form>

      <div className="navbar-right">
        <button
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        {isAuthenticated ? (
          <>
            <Link to="/upload" className="upload-nav-btn">
              <Upload size={16} />
              <span>Create</span>
            </Link>
            <div className="user-menu-wrap" ref={menuRef}>
              <button
                className="avatar-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account menu"
              >
                {user.logoUrl ? (
                  <img src={user.logoUrl} alt={user.channelName} />
                ) : (
                  getInitials(user.channelName)
                )}
              </button>
              {menuOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    {user.logoUrl ? (
                      <img src={user.logoUrl} alt={user.channelName} />
                    ) : (
                      <div className="channel-avatar">
                        {getInitials(user.channelName)}
                      </div>
                    )}
                    <div className="dropdown-header-info">
                      <div className="name">{user.channelName}</div>
                      <div className="email">{user.email}</div>
                    </div>
                  </div>
                  <Link
                    to="/studio"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={17} />
                    <span>My Studio</span>
                  </Link>
                  <Link
                    to="/upload"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Upload size={17} />
                    <span>Upload Video</span>
                  </Link>
                  <Link
                    to="/profile"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <User size={17} />
                    <span>Channel Settings</span>
                  </Link>
                  <button
                    className="dropdown-item danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
