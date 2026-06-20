import {
  LayoutDashboard,
  Users,
  Heart,
  TestTube,
  FileText,
  ClipboardList,
  Settings,
  LogOut,
  X,
  Hospital,
  UserCog,
  Droplets,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { getRole } from "../utils/auth";

import "./component.css";
import logo from "../assets/blood-logo.png";

export default function Sidebar({ open, close }) {
  const role = getRole();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // Use { divider: true, label: "..." } for section separators
  // Use { title, path, icon } for nav items
  const menuSections = {
    admin: [
      { title: "Dashboard",         path: "/admin/dashboard", icon: <LayoutDashboard size={18} /> },
      { divider: true, label: "Management" },
      { title: "Donors",            path: "/admin/donors",    icon: <Users size={18} /> },
      { title: "Blood Inventory",   path: "/admin/inventory", icon: <Heart size={18} /> },
      { title: "Requests",          path: "/admin/requests",  icon: <ClipboardList size={18} /> },
      { divider: true, label: "Operations" },
      { title: "New Donation",      path: "/admin/donations", icon: <Droplets size={18} /> },
      { title: "Partner Hospitals", path: "/admin/hospitals", icon: <Hospital size={18} /> },
      { divider: true, label: "System" },
      { title: "User Management",   path: "/admin/user-management", icon: <UserCog size={18} /> },
      { title: "Requests",          path: "/admin/requests",  icon: <ClipboardList size={18} /> },
      { title: "Settings",          path: "/admin/settings",  icon: <Settings size={18} /> },
    ],

    nurse: [
      { title: "Dashboard",      path: "/nurse/dashboard", icon: <LayoutDashboard size={18} /> },
      { divider: true, label: "Management" },
      { title: "Donors",         path: "/nurse/donors",    icon: <Users size={18} /> },
      { title: "Blood Inventory",path: "/nurse/inventory", icon: <Heart size={18} /> },
      { title: "Requests",       path: "/nurse/requests",  icon: <ClipboardList size={18} /> },
      { divider: true, label: "Operations" },
      { title: "New Donation",   path: "/nurse/donations", icon: <Droplets size={18} /> },
      { divider: true, label: "System" },
      { title: "Settings",       path: "/nurse/settings",  icon: <Settings size={18} /> },
    ],

    reception: [
      { title: "Dashboard",          path: "/reception/dashboard",    icon: <LayoutDashboard size={18} /> },
      { divider: true, label: "Appointments" },
      { title: "Appointments",       path: "/reception/appointments", icon: <ClipboardList size={18} /> },
      { title: "Donor Check-In",     path: "/reception/checkin",      icon: <Users size={18} /> },
      { divider: true, label: "Operations" },
      { title: "Walk-In Donation",   path: "/reception/walkin",       icon: <Droplets size={18} /> },
      { title: "Donor Records",      path: "/reception/donors",       icon: <FileText size={18} /> },
      { divider: true, label: "System" },
      { title: "Settings",           path: "/reception/settings",     icon: <Settings size={18} /> },
    ],

    lab_nurse: [
      { title: "Dashboard",   path: "/lab/dashboard", icon: <LayoutDashboard size={18} /> },
      { divider: true, label: "Management" },
      { title: "Blood Tests", path: "/lab/tests",     icon: <TestTube size={18} /> },
      { title: "Results",     path: "/lab/results",   icon: <FileText size={18} /> },
      { divider: true, label: "System" },
      { title: "Settings",    path: "/lab/settings",  icon: <Settings size={18} /> },
    ],
  };

  const items = menuSections[role] || [];

  return (
    <div className={`sidebar ${open ? "show" : ""}`}>

      {/* Top bar */}
      <div className="sidebar-header">
        <div className="header-logo">
          <div className="logo-image">
            <img src={logo} alt="Blood Bank Logo" />
          </div>
          <div className="logo-text">
            <span>Gonder</span>
            <p>Blood Bank Service</p>
          </div>
        </div>
        <button className="sidebar-close-btn" onClick={close} aria-label="Close sidebar">
          <X size={22} />
        </button>
      </div>

      {/* Scrollable nav */}
      <div className="sidebar-container">
        <nav className="sidebar-menu">
          {items.map((item, index) =>
            item.divider ? (
              <div key={`divider-${index}`} className="sidebar-divider">
                <span>{item.label}</span>
              </div>
            ) : (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "sidebar-menu-item active" : "sidebar-menu-item"
                }
                onClick={close}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-title">{item.title}</span>
              </NavLink>
            )
          )}
        </nav>

        {/* Logout */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
