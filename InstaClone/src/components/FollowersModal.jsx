import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CloseIcon, SearchIcon } from './Icons';

export const FollowersModal = () => {
  const navigate = useNavigate();
  const { isFollowersOpen, setIsFollowersOpen, followers, unfollowUser } = useApp();
  const [filterText, setFilterText] = useState('');

  if (!isFollowersOpen) return null;

  const filteredFollowers = followers.filter(f =>
    f.username.toLowerCase().includes(filterText.toLowerCase()) ||
    (f.name && f.name.toLowerCase().includes(filterText.toLowerCase()))
  );

  return (
    <div className="modal-overlay" onClick={() => setIsFollowersOpen(false)}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '420px', maxHeight: '80vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ width: '24px' }}></div>
          <span style={{ fontWeight: 600 }}>Followers</span>
          <button style={{ color: 'var(--text-muted)' }} onClick={() => setIsFollowersOpen(false)}>
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Search */}
        <div style={{ padding: '12px 16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-input)',
              borderRadius: '8px',
              padding: '6px 12px',
              gap: '8px'
            }}
          >
            <SearchIcon size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search followers..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '13px'
              }}
            />
          </div>
        </div>

        <hr style={{ borderColor: 'var(--border-subtle)', margin: '0' }} />

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px', maxHeight: '350px' }}>
          {filteredFollowers.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredFollowers.map((f) => (
                <div
                  key={f.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                    onClick={() => {
                      setIsFollowersOpen(false);
                      navigate(`/profile/${f.username}`);
                    }}
                  >
                    {f.profilePic ? (
                      <img
                        src={f.profilePic}
                        alt={f.username}
                        style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--bg-elevated)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)'
                        }}
                      >
                        <i className="bi bi-person-fill" style={{ fontSize: '20px' }}></i>
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, fontSize: '13.5px' }}>{f.username}</span>
                      <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{f.name || 'Instagram User'}</span>
                    </div>
                  </div>

                  <button
                    className="btn-secondary-ig"
                    style={{ fontSize: '12px', padding: '5px 14px' }}
                    onClick={() => unfollowUser(f.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px 0' }}>
              No followers found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowersModal;
