import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CloseIcon } from './Icons';
import { userService } from '../services/api';

export const EditProfileModal = () => {
  const { isEditProfileOpen, setIsEditProfileOpen, profile, updateProfile } = useApp();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    username: profile?.username || '',
    bio: profile?.bio || '',
    website: profile?.website || '',
    profilePic: profile?.profilePic || ''
  });

  useEffect(() => {
    if (isEditProfileOpen && profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        name: profile.name || '',
        username: profile.username || '',
        bio: profile.bio || '',
        website: profile.website || '',
        profilePic: profile.profilePic || ''
      });
    }
  }, [isEditProfileOpen, profile]);

  if (!isEditProfileOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const data = new FormData();
      data.append('file', file);
      const res = await userService.uploadAvatar(data);
      const url = res.data?.profilePic || res.data?.url || '';
      setFormData(prev => ({ ...prev, profilePic: url }));
    } catch (err) {
      console.error('Avatar upload failed', err);
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    setFormData(prev => ({ ...prev, profilePic: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({
      ...formData,
      profilePic: formData.profilePic ? formData.profilePic.trim() : ''
    });
    setIsEditProfileOpen(false);
  };

  return (
    <div className="modal-overlay" onClick={() => setIsEditProfileOpen(false)}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '520px', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <button style={{ color: 'var(--text-muted)' }} onClick={() => setIsEditProfileOpen(false)}>
            <CloseIcon size={20} />
          </button>
          <span style={{ fontWeight: 600 }}>Edit profile</span>
          <button className="action-link" style={{ fontSize: '14px', fontWeight: 600 }} onClick={handleSubmit}>
            Done
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px 20px', overflowY: 'auto' }}>
          {/* Avatar row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: '12px',
              marginBottom: '20px'
            }}
          >
            {formData.profilePic ? (
              <img
                src={formData.profilePic}
                alt="avatar"
                style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '26px'
                }}
              >
                <i className="bi bi-person-fill"></i>
              </div>
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '15px' }}>{formData.username}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary-blue"
                  style={{ padding: '4px 12px', fontSize: '12px' }}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? 'Uploading…' : formData.profilePic ? 'Change photo' : 'Upload photo'}
                </button>

                {Boolean(formData.profilePic) && (
                  <button
                    type="button"
                    style={{
                      background: 'transparent',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      color: 'var(--like-red)',
                      padding: '4px 12px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      fontWeight: 500
                    }}
                    onClick={handleRemovePhoto}
                  >
                    Remove photo
                  </button>
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </div>


            </div>
          </div>

          {/* Form fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Username
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Website
              </label>
              <input
                type="text"
                name="website"
                placeholder="https://..."
                value={formData.website}
                onChange={handleChange}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Bio
              </label>
              <textarea
                name="bio"
                rows={4}
                value={formData.bio}
                onChange={handleChange}
                maxLength={150}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  outline: 'none',
                  resize: 'none',
                  fontFamily: 'inherit'
                }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', textAlign: 'right' }}>
                {formData.bio.length}/150
              </span>
            </div>

          </div>

          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              type="button"
              className="btn-secondary-ig"
              onClick={() => setIsEditProfileOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary-blue">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
