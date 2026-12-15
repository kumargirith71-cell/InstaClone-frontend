import { useApp } from './context/AppContext';
import { useNavigate } from 'react-router-dom';

export function Suggestions() {
  const { profile, suggestions, toggleFollow, setIsEditProfileOpen, showToast } = useApp();
  const navigate = useNavigate();

  return (
    <aside className="suggestions-panel">
      {/* Current User Switch Card */}
      {profile ? (
        <div className="user-switch-card">
          <div className="user-info-row" onClick={() => navigate('/profile')}>
            {profile?.profilePic ? (
              <img
                src={profile.profilePic}
                alt={profile?.username}
                className="user-avatar-lg"
              />
            ) : (
              <div
                className="user-avatar-lg"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)'
                }}
              >
                <i className="bi bi-person-fill" style={{ fontSize: '26px' }}></i>
              </div>
            )}
            <div className="user-names">
              <span className="user-username">{profile?.username}</span>
              <span className="user-fullname">{profile?.name || 'Instagram User'}</span>
            </div>
          </div>

          <button
            className="action-link"
            onClick={() => setIsEditProfileOpen(true)}
          >
            Switch
          </button>
        </div>
      ) : (
        <div
          style={{
            padding: '16px',
            backgroundColor: 'var(--bg-elevated)',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
            Log in to Instagram
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            Log in to like, comment, post, and see updates from people you follow.
          </p>
          <button
            className="btn-primary-blue"
            style={{ width: '100%', padding: '6px', fontSize: '13px' }}
            onClick={() => navigate('/login')}
          >
            Log In
          </button>
        </div>
      )}

      {/* Suggested For You Header */}
      <div className="suggestions-header">
        <span className="suggestions-title">Suggested for you</span>
        <button
          className="see-all-link"
          onClick={() => showToast("Showing all recommended accounts from database")}
        >
          See All
        </button>
      </div>

      {/* Suggestions List (Only users from database) */}
      <div className="suggestions-list">
        {suggestions && suggestions.length > 0 ? (
          suggestions.map((user) => (
            <div key={user.id} className="suggestion-row">
              <div
                className="suggestion-user"
                onClick={() => navigate(`/profile/${user.username}`)}
              >
                <img
                  src={user.profilePic || '/images/150.jpg'}
                  alt={user.username}
                  className="suggestion-avatar"
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                    {user.username}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {user.subtitle || 'Suggested for you'}
                  </span>
                </div>
              </div>

              <button
                className={`follow-btn ${user.isFollowing ? 'following' : ''}`}
                onClick={() => toggleFollow(user.id, user.username)}
              >
                {user.isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          ))
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '8px 0' }}>
            No new accounts suggested in database.
          </div>
        )}
      </div>

      {/* Footer Links & Meta */}
      <div className="footer-meta">
        {/* <div className="footer-links">
          <a href="#about" onClick={(e) => { e.preventDefault(); showToast("Instagram clone info"); }}>About</a> •
          <a href="#help" onClick={(e) => { e.preventDefault(); showToast("Help center"); }}>Help</a> •
          <a href="#press" onClick={(e) => { e.preventDefault(); showToast("Press releases"); }}>Press</a> •
          <a href="#api" onClick={(e) => { e.preventDefault(); showToast("Developer API"); }}>API</a> •
          <a href="#jobs" onClick={(e) => { e.preventDefault(); showToast("Careers"); }}>Jobs</a> •
          <a href="#privacy" onClick={(e) => { e.preventDefault(); showToast("Privacy policy"); }}>Privacy</a> •
          <a href="#terms" onClick={(e) => { e.preventDefault(); showToast("Terms of service"); }}>Terms</a> •
          <a href="#locations" onClick={(e) => { e.preventDefault(); showToast("Locations"); }}>Locations</a> •
          <a href="#language" onClick={(e) => { e.preventDefault(); showToast("English (US)"); }}>Language</a>
        </div> */}
        <div>Girith's INSTAGRAM (CLONE)</div>
      </div>
    </aside>
  );
}

export default Suggestions;
