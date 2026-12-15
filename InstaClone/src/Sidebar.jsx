import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from './context/AppContext';
import {
  InstagramLogo,
  InstagramGlyph,
  HomeIcon,
  ExploreIcon,
  ReelsIcon,
  MessagesIcon,
  NotificationsIcon,
  CreateIcon,
  ThreadsIcon,
  MenuIcon,
  SunIcon,
  MoonIcon,
  BookmarkIcon
} from './components/Icons';

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    profile,
    theme,
    toggleTheme,
    logout,
    setIsCreateModalOpen,
    setIsNotificationsOpen,
    showToast
  } = useApp();

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  // Close more menu on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isHome = location.pathname === '/';
  const isExplore = location.pathname === '/explore';
  const isProfile = location.pathname === '/profile';

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside className="sidebar">
        <div>
          {/* Logo */}
          <div className="sidebar-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <div className="d-none d-md-block">
              <InstagramLogo height={28} color="var(--text-primary)" />
            </div>
            <div className="d-block d-md-none">
              <InstagramGlyph size={26} color="var(--text-primary)" />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="sidebar-nav">
            <div
              className={`sidebar-item ${isHome ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              <div className="sidebar-icon">
                <HomeIcon filled={isHome} size={24} />
              </div>
              <span className="sidebar-item-label">Home</span>
            </div>

            <div
              className={`sidebar-item ${isExplore ? 'active' : ''}`}
              onClick={() => navigate('/explore')}
            >
              <div className="sidebar-icon">
                <ExploreIcon filled={isExplore} size={24} />
              </div>
              <span className="sidebar-item-label">Explore</span>
            </div>

            <div
              className="sidebar-item"
              onClick={() => showToast("Reels feature coming soon!")}
            >
              <div className="sidebar-icon">
                <ReelsIcon size={24} />
              </div>
              <span className="sidebar-item-label">Reels</span>
            </div>

            <div
              className="sidebar-item"
              onClick={() => showToast("Messages feature coming soon!")}
            >
              <div className="sidebar-icon">
                <MessagesIcon size={24} />
              </div>
              <span className="sidebar-item-label">Messages</span>
            </div>

            <div
              className="sidebar-item"
              onClick={() => setIsNotificationsOpen(true)}
            >
              <div className="sidebar-icon">
                <NotificationsIcon size={24} />
              </div>
              <span className="sidebar-item-label">Notifications</span>
            </div>

            <div
              className="sidebar-item"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <div className="sidebar-icon">
                <CreateIcon size={24} />
              </div>
              <span className="sidebar-item-label">Create</span>
            </div>

            <div
              className={`sidebar-item ${isProfile ? 'active' : ''}`}
              onClick={() => navigate('/profile')}
            >
              <div className="sidebar-icon">
                {profile?.profilePic ? (
                  <img
                    src={profile.profilePic}
                    alt={profile?.username}
                    className={`sidebar-avatar ${isProfile ? 'active-ring' : ''}`}
                  />
                ) : (
                  <div
                    className={`sidebar-avatar ${isProfile ? 'active-ring' : ''}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    <i className="bi bi-person-fill" style={{ fontSize: '13px' }}></i>
                  </div>
                )}
              </div>
              <span className="sidebar-item-label">Profile</span>
            </div>
          </nav>
        </div>

        {/* Bottom Footer Section */}
        <div className="sidebar-footer" ref={moreMenuRef} style={{ position: 'relative' }}>
          {/* More Popup Menu */}
          {isMoreMenuOpen && (
            <div
              style={{
                position: 'absolute',
                bottom: '56px',
                left: '4px',
                width: '240px',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                boxShadow: 'var(--popover-shadow)',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                zIndex: 200,
                animation: 'scaleIn 0.15s ease-out'
              }}
            >
              <button
                className="sidebar-item"
                style={{ width: '100%', fontSize: '13.5px', padding: '10px 12px' }}
                onClick={() => {
                  toggleTheme();
                  setIsMoreMenuOpen(false);
                  showToast(`Switched to ${theme === 'dark' ? 'Light' : 'Dark'} mode`);
                }}
              >
                <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
                  {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
                </div>
                <span>Switch appearance ({theme === 'dark' ? 'Light' : 'Dark'})</span>
              </button>

              <button
                className="sidebar-item"
                style={{ width: '100%', fontSize: '13.5px', padding: '10px 12px' }}
                onClick={() => {
                  navigate('/profile');
                  setIsMoreMenuOpen(false);
                }}
              >
                <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
                  <BookmarkIcon size={18} />
                </div>
                <span>Saved</span>
              </button>

              <button
                className="sidebar-item"
                style={{ width: '100%', fontSize: '13.5px', padding: '10px 12px' }}
                onClick={() => {
                  showToast("Report logged. Thank you!");
                  setIsMoreMenuOpen(false);
                }}
              >
                <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
                  <i className="bi bi-exclamation-circle" style={{ fontSize: '16px' }}></i>
                </div>
                <span>Report a problem</span>
              </button>

              <hr style={{ borderColor: 'var(--border-subtle)', margin: '4px 0' }} />

              <button
                className="sidebar-item"
                style={{ width: '100%', fontSize: '13.5px', padding: '10px 12px' }}
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                <span>Log out</span>
              </button>
            </div>
          )}

          <a
            href="https://threads.net"
            target="_blank"
            rel="noopener noreferrer"
            className="sidebar-item"
          >
            <div className="sidebar-icon">
              <ThreadsIcon size={20} />
            </div>
            <span className="sidebar-item-label">Threads</span>
          </a>

          <div
            className="sidebar-item"
            onClick={() => setIsMoreMenuOpen(prev => !prev)}
          >
            <div className="sidebar-icon">
              <MenuIcon size={24} />
            </div>
            <span className="sidebar-item-label">More</span>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="mobile-bottom-nav"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '52px',
          backgroundColor: 'var(--bg-primary)',
          borderTop: '1px solid var(--border-color)',
          zIndex: 100,
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '0 12px'
        }}
      >
        <button onClick={() => navigate('/')}>
          <HomeIcon filled={isHome} size={24} />
        </button>
        <button onClick={() => navigate('/explore')}>
          <ExploreIcon filled={isExplore} size={24} />
        </button>
        <button onClick={() => setIsCreateModalOpen(true)}>
          <CreateIcon size={24} />
        </button>
        <button onClick={() => showToast("Reels preview")}>
          <ReelsIcon size={24} />
        </button>
        <button onClick={() => navigate('/profile')}>
          {profile?.profilePic ? (
            <img
              src={profile.profilePic}
              alt="profile"
              style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-elevated)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)'
              }}
            >
              <i className="bi bi-person-fill" style={{ fontSize: '12px' }}></i>
            </div>
          )}
        </button>
      </nav>
    </>
  );
}

export default Sidebar;
