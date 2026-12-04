import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, ReceiptText, LogOut, Wallet, ArrowLeftRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() { logout(); navigate("/login"); }
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Wallet size={21}/></span> LEDGR</div>
      <nav aria-label="Main navigation">
        <NavLink to="/dashboard"><LayoutDashboard size={18}/> Dashboard</NavLink>
        <NavLink to="/transactions"><ReceiptText size={18}/> Transactions</NavLink>
        <NavLink to="/import-export"><ArrowLeftRight size={18}/> Import &amp; Export</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <div className="avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div>
        <div className="user-label"><strong>{user?.name}</strong><small>{user?.email}</small></div>
        <button className="icon-button" aria-label="Log out" title="Log out" onClick={signOut}><LogOut size={18}/></button>
      </div>
    </aside>
    <main id="main-content" className="main-content" tabIndex="-1"><Outlet /></main>
  </div>;
}
