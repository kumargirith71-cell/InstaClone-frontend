import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CloseIcon, EmojiIcon } from './Icons';

export const CreatePostModal = () => {
  const { isCreateModalOpen, setIsCreateModalOpen, addNewPost, profile } = useApp();

  const [imageUrl, setImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [hashtags, setHashtags] = useState('');

  if (!isCreateModalOpen) return null;

  const handleShare = async () => {
    if (uploading) return;
    setUploading(true);
    try {
      const finalImage = selectedFile ? '' : imageUrl;
      await addNewPost({
        file: selectedFile,
        image: finalImage,
        caption,
        location: location || 'Chennai, India',
        hashtags
      });
      // reset form
      setSelectedFile(null);
      setImageUrl('');
      setCaption('');
      setLocation('');
      setHashtags('');
      setIsCreateModalOpen(false);
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setImageUrl(URL.createObjectURL(file));
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '750px', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <button
            style={{ color: 'var(--text-muted)' }}
            onClick={() => setIsCreateModalOpen(false)}
          >
            <CloseIcon size={20} />
          </button>
          <span style={{ fontWeight: 600 }}>Create new post</span>
          <button
            className="action-link"
            style={{ fontSize: '14px', fontWeight: 600 }}
            onClick={handleShare}
            disabled={uploading}
          >
            {uploading ? 'Sharing...' : 'Share'}
          </button>
        </div>

        {/* Content Body */}
        <div style={{ display: 'flex', flexDirection: 'row', flex: 1, minHeight: '420px', flexWrap: 'wrap' }}>
          {/* Left: Media Preview & Selector */}
          <div
            style={{
              flex: '1 1 360px',
              backgroundColor: 'var(--bg-secondary)',
              borderRight: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              position: 'relative'
            }}
          >
            {imageUrl ? (
              <div style={{ width: '100%', height: '340px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src={imageUrl}
                  alt="Preview"
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '8px' }}
                />
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <i className="bi bi-images" style={{ fontSize: '54px', color: 'var(--text-muted)' }}></i>
                <h5 style={{ marginTop: '14px', fontWeight: 500, fontSize: '18px' }}>Select photo to share</h5>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Upload a file from your computer</p>

                <label
                  className="btn-primary-blue"
                  style={{ display: 'inline-block', marginTop: '10px', cursor: 'pointer' }}
                >
                  Select from Computer
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Right: Caption & Settings */}
          <div style={{ flex: '1 1 300px', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* User row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {profile?.profilePic ? (
                <img
                  src={profile.profilePic}
                  alt={profile?.username}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--bg-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)'
                  }}
                >
                  <i className="bi bi-person-fill" style={{ fontSize: '15px' }}></i>
                </div>
              )}
              <span style={{ fontWeight: 600, fontSize: '14px' }}>{profile?.username}</span>
            </div>

            {/* Caption */}
            <div style={{ position: 'relative' }}>
              <textarea
                placeholder="Write a caption..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={2200}
                rows={5}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  resize: 'none',
                  fontSize: '14px',
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '12px' }}>
                <EmojiIcon size={18} />
                <span>{caption.length}/2,200</span>
              </div>
            </div>

            <hr style={{ borderColor: 'var(--border-subtle)', margin: '0' }} />

            {/* Location */}
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Add Location
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="bi bi-geo-alt" style={{ color: 'var(--text-muted)' }}></i>
                <input
                  type="text"
                  placeholder="e.g. Marina Beach, Chennai"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text-primary)',
                    fontSize: '13.5px'
                  }}
                />
              </div>
            </div>

            <hr style={{ borderColor: 'var(--border-subtle)', margin: '0' }} />

            {/* Hashtags */}
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Hashtags (separated by spaces)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>#</span>
                <input
                  type="text"
                  placeholder="travel coding nature"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text-primary)',
                    fontSize: '13.5px'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
