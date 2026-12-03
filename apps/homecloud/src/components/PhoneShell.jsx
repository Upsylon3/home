import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle.jsx";

// Phones hide the sidebar (see "Phone shell" in index.css). This slim top bar and
// bottom tab bar keep the content first while every sidebar destination stays one
// tap away: Files, Settings (storage use, HOME account, sign out) and, for
// administrators, Storage activity. Media, Notes, Tasks and Monitor use the same
// bottom-bar pattern. Render it as the first child of <main>.
export default function PhoneShell({ admin = false }) {
  const itemClass = ({ isActive }) => `bottom-nav-item${isActive ? " active" : ""}`;
  return (
    <>
      <header className="phone-topbar">
        <div className="sidebar-brand">
          <span>●</span> homecloud
        </div>
        <ThemeToggle className="icon-btn" iconOnly />
      </header>
      <nav className="bottom-nav" aria-label="HomeCloud sections">
        <NavLink to="/" end className={itemClass}>
          Files
        </NavLink>
        <NavLink to="/settings" className={itemClass}>
          Settings
        </NavLink>
        {admin && (
          <NavLink to="/admin" className={itemClass}>
            Storage
          </NavLink>
        )}
      </nav>
    </>
  );
}
