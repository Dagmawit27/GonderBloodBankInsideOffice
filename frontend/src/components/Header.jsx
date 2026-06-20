import { useState } from 'react';
import { Menu, User, ChevronDown, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../utils/auth';
import './component.css';

export default function Header({ toggleSidebar }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const user = getUser();
  const username = user?.name || user?.username || user?.email || 'User';

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="header">
      <div className="header-container">

        {/* Left — hamburger (mobile only) */}
        <div className="header-left">
          <button
            className="menu-toggle-btn"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu size={22} />
          </button>
          <p className="header-welcome">Welcome</p>
        </div>

        {/* Right — profile */}
        <div className="header-right">
          <div className="profile-wrapper">
            <button
              className="profile-btn"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-label="User menu"
            >
              <div className="profile-avatar">
                <User size={16} />
              </div>
              <span className="profile-username">{username}</span>
              <ChevronDown size={14} className={`chevron ${dropdownOpen ? 'open' : ''}`} />
            </button>

            {dropdownOpen && (
              <>
                {/* click-outside backdrop */}
                <div
                  className="dropdown-backdrop"
                  onClick={() => setDropdownOpen(false)}
                />
                <div className="profile-dropdown">
                  <div className="dropdown-user-info">
                    <div className="dropdown-avatar">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="dropdown-name">{username}</p>
                      <p className="dropdown-role">{user?.role?.replace('_', ' ') || 'Staff'}</p>
                    </div>
                  </div>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item" onClick={() => { setDropdownOpen(false); navigate('/settings'); }}>
                    <Settings size={15} />
                    <span>Settings</span>
                  </button>
                  <button className="dropdown-item logout" onClick={handleLogout}>
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
