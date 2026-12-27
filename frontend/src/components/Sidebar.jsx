import { NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  Upload,
  User,
  Code2,
  Music,
  Gamepad2,
  GraduationCap,
  Film,
  Cpu,
  Trophy,
  Newspaper,
  Camera,
  Compass,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const CATEGORY_ITEMS = [
  { name: "All", icon: Compass },
  { name: "Coding", icon: Code2 },
  { name: "Music", icon: Music },
  { name: "Gaming", icon: Gamepad2 },
  { name: "Education", icon: GraduationCap },
  { name: "Entertainment", icon: Film },
  { name: "Technology", icon: Cpu },
  { name: "Sports", icon: Trophy },
  { name: "News", icon: Newspaper },
  { name: "Vlogs", icon: Camera },
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "All";

  const handleCategoryClick = (name) => {
    onCloseMobile();
    if (name === "All") {
      navigate("/");
    } else {
      navigate(`/?category=${encodeURIComponent(name)}`);
    }
  };

  const sidebarClasses = [
    "sidebar",
    collapsed ? "collapsed" : "",
    mobileOpen ? "mobile-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? "open" : ""}`}
        onClick={onCloseMobile}
      />
      <aside className={sidebarClasses}>
        <div className="sidebar-section">
          <NavLink
            to="/"
            end
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `sidebar-link ${isActive && activeCategory === "All" ? "active" : ""}`
            }
          >
            <Home size={20} />
            <span className="sidebar-text">Home</span>
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink
                to="/studio"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <LayoutDashboard size={20} />
                <span className="sidebar-text">My Studio</span>
              </NavLink>
              <NavLink
                to="/upload"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Upload size={20} />
                <span className="sidebar-text">Upload Video</span>
              </NavLink>
              <NavLink
                to="/profile"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <User size={20} />
                <span className="sidebar-text">Channel Settings</span>
              </NavLink>
            </>
          )}
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Explore</div>
          {CATEGORY_ITEMS.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => handleCategoryClick(name)}
              className={`sidebar-link ${
                location.pathname === "/" &&
                activeCategory.toLowerCase() === name.toLowerCase()
                  ? "active"
                  : ""
              }`}
            >
              <Icon size={19} />
              <span className="sidebar-text">{name}</span>
            </button>
          ))}
        </div>
      </aside>
    </>
  );
}
