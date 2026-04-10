import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="navbar__brand">
        <Link to="/projects">TaskFlow</Link>
        <span className="navbar__tag">Assignment build</span>
      </div>
      <div className="navbar__actions">
        <button className="ghost-button" onClick={toggleTheme} type="button">
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
        <div className="navbar__user">
          <span>{user?.name}</span>
          <span>{user?.email}</span>
        </div>
        <button
          className="secondary-button"
          onClick={() => {
            logout();
            navigate("/login");
          }}
          type="button"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

