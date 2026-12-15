import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CloseIcon } from './Icons';

export const AddHighlightModal = ({ isOpen, onClose }) => {
  const { addHighlight, posts, profile } = useApp();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [selectedImage, setSelectedImage] = useState('');

  if (!isOpen) return null;

  const userPosts = posts.filter((p) => p.username === profile?.username);
  const sampleCovers = [
    '/images/photo-1500530855697-b586d89ba3ee.jpg',
    '/images/photo-1534438327276-14e5300c3a48.jpg',
    '/images/photo-1470770841072-f978cf4d019e.jpg',
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const finalTitle = title.trim() || 'Highlight';
    const finalImage = selectedImage || userPosts[0]?.image || sampleCovers[0];

    addHighlight({ title: finalTitle, image: finalImage });
    setTitle('');
    setSelectedImage('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '420px', borderRadius: '16px', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <button style={{ color: 'var(--text-muted)' }} onClick={onClose}>
            <CloseIcon size={20} />
          </button>
          <span style={{ fontWeight: 600 }}>New Highlight</span>
          <button
            className="action-link"
            style={{ fontWeight: 600, fontSize: '14px' }}
            onClick={handleSave}
          >
            Done
          </button>
        </div>

        <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Highlight Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '84px',
                height: '84px',
                borderRadius: '50%',
                padding: '3px',
                border: '2px solid var(--accent-blue)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--bg-elevated)',
                overflow: 'hidden',
              }}
              onClick={() => fileInputRef.current?.click()}
              title="Click to change cover"
            >
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt="cover"
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '24px' }}>
                  <i className="bi bi-camera"></i>
                </div>
              )}
            </div>

            <button
              type="button"
              className="action-link"
              style={{ fontSize: '13px' }}
              onClick={() => fileInputRef.current?.click()}
            >
              {selectedImage ? 'Change Cover' : 'Upload Cover'}
            </button>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
          </div>

          {/* Highlight Title */}
          <div>
            <label
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              Highlight Name
            </label>
            <input
              type="text"
              placeholder="e.g. Travel, Friends, Memories..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: 'var(--text-primary)',
                fontSize: '14px',
                outline: 'none',
              }}
              autoFocus
            />
          </div>

          {/* Pick from posts if available */}
          {userPosts.length > 0 && (
            <div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                Or choose from your posts
              </span>
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
                {userPosts.map((p) => (
                  <img
                    key={p.id}
                    src={p.image}
                    alt="post option"
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                      cursor: 'pointer',
                      border:
                        selectedImage === p.image
                          ? '2px solid var(--accent-blue)'
                          : '1px solid var(--border-color)',
                    }}
                    onClick={() => setSelectedImage(p.image)}
                  />
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" className="btn-secondary-ig" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn-primary-blue" onClick={handleSave}>
              Add Highlight
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddHighlightModal;
