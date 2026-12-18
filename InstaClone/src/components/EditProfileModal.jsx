import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { CloseIcon } from './Icons';
import { userService } from '../services/api';
import { compressImage } from '../utils/imageCompress';

export const EditProfileModal = () => {
  const { isEditProfileOpen, setIsEditProfileOpen, profile, updateProfile, showToast } = useApp();
  const fileInputRef = useRef(null);
  const uploadPromiseRef = useRef(null);
  const uploadSeqRef = useRef(0);
  const localPreviewRef = useRef('');

  const [localPreviewUrl, setLocalPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    username: profile?.username || '',
    bio: profile?.bio || '',
    website: profile?.website || '',
    profilePic: profile?.profilePic || ''
  });

  const revokeLocalPreview = useCallback(() => {
    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
      localPreviewRef.current = '';
    }
  }, []);

  const handleClose = useCallback(() => {
    uploadSeqRef.current += 1;
    uploadPromiseRef.current = null;
    revokeLocalPreview();
    setLocalPreviewUrl('');
    setUploading(false);
    setSaving(false);
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsEditProfileOpen(false);
  }, [revokeLocalPreview, setIsEditProfileOpen]);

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
      setLocalPreviewUrl('');
      setUploading(false);
      setSaving(false);
      setUploadError('');
      uploadSeqRef.current += 1;
      uploadPromiseRef.current = null;
      revokeLocalPreview();
    }
    return () => {
      uploadSeqRef.current += 1;
      uploadPromiseRef.current = null;
      revokeLocalPreview();
    };
  }, [isEditProfileOpen, profile, revokeLocalPreview]);

  if (!isEditProfileOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      const msg = 'Please select a valid image file.';
      setUploadError(msg);
      showToast?.(msg);
      return;
    }

    const seq = ++uploadSeqRef.current;
    revokeLocalPreview();
    const previewUrl = URL.createObjectURL(file);
    localPreviewRef.current = previewUrl;
    setLocalPreviewUrl(previewUrl);
    setUploadError('');
    setUploading(true);

    const uploadTask = (async () => {
      try {
        const compressed = await compressImage(file, { maxSize: 400, quality: 0.82 });
        if (seq !== uploadSeqRef.current) {
          return { ok: false, cancelled: true };
        }

        const data = new FormData();
        data.append('file', compressed);
        const res = await userService.uploadAvatar(data);
        if (seq !== uploadSeqRef.current) {
          return { ok: false, cancelled: true };
        }

        const url = res.data?.profilePic || res.data?.url || '';
        if (!url) {
          throw new Error('Avatar upload returned no URL.');
        }

        setFormData(prev => ({ ...prev, profilePic: url }));
        return { ok: true, url };
      } catch (err) {
        if (seq !== uploadSeqRef.current) {
          return { ok: false, cancelled: true };
        }
        console.error('Avatar upload failed', err);
        const msg =
          err?.response?.data?.message ||
          (typeof err?.response?.data === 'string' ? err.response.data : null) ||
          'Failed to upload avatar. Please try again.';
        setUploadError(msg);
        showToast?.(msg);
        revokeLocalPreview();
        setLocalPreviewUrl('');
        return { ok: false, error: msg };
      } finally {
        if (seq === uploadSeqRef.current) {
          setUploading(false);
          if (uploadPromiseRef.current === uploadTask) {
            uploadPromiseRef.current = null;
          }
        }
      }
    })();

    uploadPromiseRef.current = uploadTask;
  };

  const handleRemovePhoto = () => {
    uploadSeqRef.current += 1;
    uploadPromiseRef.current = null;
    revokeLocalPreview();
    setLocalPreviewUrl('');
    setUploading(false);
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setFormData(prev => ({ ...prev, profilePic: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      let resolvedProfilePic = formData.profilePic ? formData.profilePic.trim() : '';

      if (uploadPromiseRef.current) {
        const uploadResult = await uploadPromiseRef.current;
        if (!uploadResult?.ok) {
          if (!uploadResult?.cancelled) {
            const msg = uploadResult?.error || 'Avatar upload failed. Please try again.';
            setUploadError(msg);
          }
          return;
        }
        if (uploadResult.url) {
          resolvedProfilePic = uploadResult.url.trim();
        }
      }

      const saved = await updateProfile({
        ...formData,
        profilePic: resolvedProfilePic
      });

      if (saved) {
        handleClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const displayedAvatar = localPreviewUrl || formData.profilePic;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '520px', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <button type="button" style={{ color: 'var(--text-muted)' }} onClick={handleClose} disabled={saving}>
            <CloseIcon size={20} />
          </button>
          <span style={{ fontWeight: 600 }}>Edit profile</span>
          <button
            type="button"
            className="action-link"
            style={{ fontSize: '14px', fontWeight: 600, opacity: saving ? 0.6 : 1 }}
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Done'}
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
            {displayedAvatar ? (
              <img
                src={displayedAvatar}
                alt="avatar"
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  opacity: uploading ? 0.7 : 1
                }}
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
                  disabled={uploading || saving}
                >
                  {uploading ? 'Uploading…' : displayedAvatar ? 'Change photo' : 'Upload photo'}
                </button>

                {Boolean(displayedAvatar) && (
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
                    disabled={saving}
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

              {uploadError && (
                <div role="alert" style={{ marginTop: '8px', fontSize: '12px', color: 'var(--like-red)' }}>
                  {uploadError}
                </div>
              )}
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
              onClick={handleClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-blue"
              disabled={saving}
              style={{ opacity: saving ? 0.65 : 1 }}
            >
              {saving ? (uploading ? 'Uploading & Saving…' : 'Saving…') : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
