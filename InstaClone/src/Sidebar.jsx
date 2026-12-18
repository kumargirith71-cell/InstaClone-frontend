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
  const mobileMoreMenuRef = useRef(null);
  const mobileMoreTriggerRef = useRef(null);

  // Close more menu on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      const inDesktop = moreMenuRef.current && moreMenuRef.current.contains(e.target);
      const inMobileMenu = mobileMoreMenuRef.current && mobileMoreMenuRef.current.contains(e.target);
      const inMobileTrigger = mobileMoreTriggerRef.current && mobileMoreTriggerRef.current.contains(e.target);
      if (!inDesktop && !inMobileMenu && !inMobileTrigger) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleToggleAppearance = () => {
    toggleTheme();
    setIsMoreMenuOpen(false);
    showToast(`Switched to ${theme === 'dark' ? 'Light' : 'Dark'} mode`);
  };

  const handleOpenSaved = () => {
    navigate('/profile');
    setIsMoreMenuOpen(false);
  };

  const handleReportProblem = () => {
    showToast("Report logged. Thank you!");
    setIsMoreMenuOpen(false);
  };

  const handleLogout = () => {
    setIsMoreMenuOpen(false);
    logout();
    navigate('/login');
  };

  const renderMoreMenuItems = (includeThreads) => (
    <>
      <button
        type="button"
        className="sidebar-item"
        onClick={handleToggleAppearance}
      >
        <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
          {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </div>
        <span>Switch appearance ({theme === 'dark' ? 'Light' : 'Dark'})</span>
      </button>

      <button
        type="button"
        className="sidebar-item"
        onClick={handleOpenSaved}
      >
        <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
          <BookmarkIcon size={18} />
        </div>
        <span>Saved</span>
      </button>

      {includeThreads && (
        <a
          href="https://threads.net"
          target="_blank"
          rel="noopener noreferrer"
          className="sidebar-item"
          onClick={() => setIsMoreMenuOpen(false)}
        >
          <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
            <ThreadsIcon size={18} />
          </div>
          <span>Threads</span>
        </a>
      )}

      <button
        type="button"
        className="sidebar-item"
        onClick={handleReportProblem}
      >
        <div className="sidebar-icon" style={{ width: '20px', height: '20px' }}>
          <i className="bi bi-exclamation-circle" style={{ fontSize: '16px' }}></i>
        </div>
        <span>Report a problem</span>
      </button>

      <hr style={{ borderColor: 'var(--border-subtle)', margin: '4px 0' }} />

      <button
        type="button"
        className="sidebar-item"
        onClick={handleLogout}
      >
        <span>Log out</span>
      </button>
    </>
  );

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
            <div className="desktop-more-menu">
              {renderMoreMenuItems(false)}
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

      {/* Mobile More Popup Menu (rendered outside hidden .sidebar) */}
      {isMoreMenuOpen && (
        <div
          ref={mobileMoreMenuRef}
          className="mobile-more-menu"
          role="menu"
          aria-label="More options"
        >
          {renderMoreMenuItems(true)}
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="mobile-bottom-nav"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          height: 'calc(52px + env(safe-area-inset-bottom, 0px))',
          backgroundColor: 'var(--bg-primary)',
          borderTop: '1px solid var(--border-color)',
          zIndex: 100,
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '0 8px env(safe-area-inset-bottom, 0px)'
        }}
      >
        <button type="button" aria-label="Home" onClick={() => navigate('/')}>
          <HomeIcon filled={isHome} size={24} />
        </button>
        <button type="button" aria-label="Explore" onClick={() => navigate('/explore')}>
          <ExploreIcon filled={isExplore} size={24} />
        </button>
        <button type="button" aria-label="Create" onClick={() => setIsCreateModalOpen(true)}>
          <CreateIcon size={24} />
        </button>
        <button type="button" aria-label="Reels" onClick={() => showToast("Reels preview")}>
          <ReelsIcon size={24} />
        </button>
        <button type="button" aria-label="Profile" onClick={() => navigate('/profile')}>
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
        <button
          ref={mobileMoreTriggerRef}
          type="button"
          aria-label="More options"
          aria-expanded={isMoreMenuOpen}
          title="More"
          onClick={() => setIsMoreMenuOpen(prev => !prev)}
        >
          <MenuIcon size={22} />
        </button>
      </nav>
    </>
  );
}

export default Sidebar;
