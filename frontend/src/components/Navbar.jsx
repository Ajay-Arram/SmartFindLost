import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationAPI } from '../services/api';
import {
  Compass,
  Search,
  PlusCircle,
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  Sparkles,
  MapPin,
  CheckCircle,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowUserDropdown(false);
  }, [location.pathname]);

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationAPI.getUnreadCount();
      setUnreadCount(res.data.unread_count);
    } catch (e) {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '76px',
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      zIndex: 100,
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #173B65 0%, #2563EB 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)',
          }}>
            <Compass size={24} />
          </div>
          <div>
            <span style={{
              fontSize: '1.25rem',
              fontWeight: '800',
              fontFamily: 'Plus Jakarta Sans',
              color: 'var(--text-main)',
              letterSpacing: '-0.02em',
            }}>
              Smart<span style={{ color: 'var(--secondary)' }}>Find</span>
            </span>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '500', marginTop: '-3px' }}>
              AI Lost & Found
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }} className="desktop-nav">
          <Link
            to="/lost-items"
            style={{
              color: isActive('/lost-items') ? 'var(--secondary)' : 'var(--text-main)',
              fontWeight: isActive('/lost-items') ? '700' : '500',
              fontSize: '0.925rem',
            }}
          >
            Lost Items
          </Link>
          <Link
            to="/found-items"
            style={{
              color: isActive('/found-items') ? 'var(--secondary)' : 'var(--text-main)',
              fontWeight: isActive('/found-items') ? '700' : '500',
              fontSize: '0.925rem',
            }}
          >
            Found Items
          </Link>
          <Link
            to="/nearby"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: isActive('/nearby') ? 'var(--secondary)' : 'var(--text-main)',
              fontWeight: isActive('/nearby') ? '700' : '500',
              fontSize: '0.925rem',
            }}
          >
            <MapPin size={16} color="var(--accent)" />
            Nearby Map
          </Link>
          {isAuthenticated && (
            <Link
              to="/matches"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: isActive('/matches') ? 'var(--secondary)' : 'var(--text-main)',
                fontWeight: isActive('/matches') ? '700' : '500',
                fontSize: '0.925rem',
              }}
            >
              <Sparkles size={16} color="var(--secondary)" />
              AI Matches
            </Link>
          )}
        </nav>

        {/* Actions / Right Side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="btn btn-outline btn-sm"
            style={{ width: '38px', height: '38px', padding: 0, borderRadius: '50%' }}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              {/* Report Buttons */}
              <Link to="/report-lost" className="btn btn-sm btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <PlusCircle size={16} color="#DC2626" />
                <span>Lost Item</span>
              </Link>
              <Link to="/report-found" className="btn btn-sm btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <CheckCircle size={16} />
                <span>Found Item</span>
              </Link>

              {/* Notification Bell */}
              <Link
                to="/notifications"
                className="btn btn-outline btn-sm"
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  padding: 0,
                  borderRadius: '50%',
                }}
                title="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    background: 'var(--danger)',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '18px',
                    height: '18px',
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              {/* User Dropdown */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-full)',
                    padding: '0.35rem 0.85rem 0.35rem 0.4rem',
                    cursor: 'pointer',
                    color: 'var(--text-main)',
                  }}
                >
                  <div style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: 'var(--secondary)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '0.85rem',
                    overflow: 'hidden',
                  }}>
                    {user?.profile_picture ? (
                      <img src={user.profile_picture} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      user?.first_name ? user.first_name[0].toUpperCase() : user?.username?.[0]?.toUpperCase() || 'U'
                    )}
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                    {user?.first_name || user?.username}
                  </span>
                </button>

                {showUserDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '110%',
                    right: 0,
                    width: '200px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '0.5rem 0',
                    zIndex: 200,
                  }}>
                    <Link
                      to="/dashboard"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 1rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-main)',
                      }}
                    >
                      <User size={16} /> Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 1rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-main)',
                      }}
                    >
                      <User size={16} /> My Profile
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.65rem 1rem',
                          fontSize: '0.875rem',
                          color: 'var(--secondary)',
                          fontWeight: '600',
                        }}
                      >
                        <Shield size={16} /> Admin Portal
                      </Link>
                    )}
                    <Link
                      to="/settings"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 1rem',
                        fontSize: '0.875rem',
                        color: 'var(--text-main)',
                      }}
                    >
                      Settings
                    </Link>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.35rem 0' }} />
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 1rem',
                        fontSize: '0.875rem',
                        color: 'var(--danger)',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Link to="/login" className="btn btn-outline btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-toggle btn btn-outline btn-sm"
            style={{ width: '38px', height: '38px', padding: 0 }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: '76px',
          left: 0,
          right: 0,
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <Link to="/lost-items" style={{ color: 'var(--text-main)', fontWeight: '600' }}>Lost Items</Link>
          <Link to="/found-items" style={{ color: 'var(--text-main)', fontWeight: '600' }}>Found Items</Link>
          <Link to="/nearby" style={{ color: 'var(--text-main)', fontWeight: '600' }}>Nearby Map</Link>
          {isAuthenticated && (
            <>
              <Link to="/matches" style={{ color: 'var(--text-main)', fontWeight: '600' }}>AI Matches</Link>
              <Link to="/dashboard" style={{ color: 'var(--text-main)', fontWeight: '600' }}>Dashboard</Link>
              <Link to="/report-lost" style={{ color: 'var(--danger)', fontWeight: '600' }}>+ Report Lost Item</Link>
              <Link to="/report-found" style={{ color: 'var(--success)', fontWeight: '600' }}>+ Report Found Item</Link>
              {isAdmin && <Link to="/admin" style={{ color: 'var(--secondary)', fontWeight: '700' }}>Admin Portal</Link>}
            </>
          )}
        </div>
      )}
    </header>
  );
};
