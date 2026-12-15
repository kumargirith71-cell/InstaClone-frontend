import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CloseIcon,
  NotificationsIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  EmojiIcon,
  DotsIcon
} from './Icons';

export const PostDetailModal = () => {
  const {
    selectedPostDetail,
    setSelectedPostDetail,
    toggleLike,
    toggleSave,
    addComment,
    setOptionsModalPost,
    profile
  } = useApp();

  const [commentText, setCommentText] = useState('');

  if (!selectedPostDetail) return null;

  const handlePostComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(selectedPostDetail.id, commentText);
    // Update local copy of selectedPostDetail for instantaneous update in modal
    setSelectedPostDetail(prev => ({
      ...prev,
      comments: (prev.comments || 0) + 1,
      commentsList: [
        ...(prev.commentsList || []),
        { id: `c_${Date.now()}`, username: profile?.username || 'user', text: commentText.trim(), time: 'Just now' }
      ]
    }));
    setCommentText('');
  };

  return (
    <div className="modal-overlay" onClick={() => setSelectedPostDetail(null)}>
      <button
        style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          color: '#fff',
          zIndex: 1001,
          cursor: 'pointer'
        }}
        onClick={() => setSelectedPostDetail(null)}
      >
        <CloseIcon size={26} />
      </button>

      <div
        className="modal-card"
        style={{
          width: '90%',
          maxWidth: '1000px',
          height: '85vh',
          maxHeight: '720px',
          flexDirection: 'row',
          borderRadius: '4px',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Media */}
        <div
          style={{
            flex: '1 1 58%',
            backgroundColor: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}
        >
          <img
            src={selectedPostDetail.image}
            alt="post detail"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>

        {/* Right: Comments & Info */}
        <div
          style={{
            flex: '1 1 42%',
            backgroundColor: 'var(--bg-card)',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid var(--border-color)'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '14px 16px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {selectedPostDetail.profilePic ? (
                <img
                  src={selectedPostDetail.profilePic}
                  alt={selectedPostDetail.username}
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--bg-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)'
                  }}
                >
                  <i className="bi bi-person-fill" style={{ fontSize: '16px' }}></i>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, fontSize: '14px' }}>{selectedPostDetail.username}</span>
                {selectedPostDetail.location && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{selectedPostDetail.location}</span>
                )}
              </div>
            </div>

            <button
              onClick={() => setOptionsModalPost(selectedPostDetail)}
              style={{ color: 'var(--text-secondary)' }}
            >
              <DotsIcon size={18} />
            </button>
          </div>

          {/* Comments list scroll area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Caption */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              {selectedPostDetail.profilePic ? (
                <img
                  src={selectedPostDetail.profilePic}
                  alt={selectedPostDetail.username}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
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
                    color: 'var(--text-muted)',
                    flexShrink: 0
                  }}
                >
                  <i className="bi bi-person-fill" style={{ fontSize: '15px' }}></i>
                </div>
              )}
              <div style={{ fontSize: '13.5px', lineHeight: 1.45 }}>
                <span style={{ fontWeight: 600, marginRight: '6px' }}>{selectedPostDetail.username}</span>
                <span>{selectedPostDetail.caption}</span>
                {selectedPostDetail.hashtags && (
                  <div style={{ marginTop: '4px' }}>
                    {selectedPostDetail.hashtags.map((tag, i) => (
                      <span key={i} className="hashtag" style={{ marginRight: '6px' }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {selectedPostDetail.timestamp}
                </div>
              </div>
            </div>

            <hr style={{ borderColor: 'var(--border-subtle)', margin: '4px 0' }} />

            {/* Comment items */}
            {selectedPostDetail.commentsList && selectedPostDetail.commentsList.length > 0 ? (
              selectedPostDetail.commentsList.map((c, i) => (
                <div key={c.id || i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-elevated)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '12px',
                      flexShrink: 0
                    }}
                  >
                    {(c.username || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div style={{ fontSize: '13.5px', lineHeight: 1.45, flex: 1 }}>
                    <span style={{ fontWeight: 600, marginRight: '6px' }}>{c.username}</span>
                    <span>{c.text}</span>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {c.time || '1h'}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0', fontSize: '13px' }}>
                No comments yet. Be the first to comment!
              </div>
            )}
          </div>

          {/* Action toolbar & Likes */}
          <div style={{ borderTop: '1px solid var(--border-color)', padding: '12px 16px 8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  className={`action-btn ${selectedPostDetail.isLiked ? 'liked' : ''}`}
                  onClick={() => {
                    toggleLike(selectedPostDetail.id);
                    setSelectedPostDetail(p => ({
                      ...p,
                      isLiked: !p.isLiked,
                      likes: !p.isLiked ? (p.likes ?? 0) + 1 : Math.max(0, (p.likes ?? 0) - 1)
                    }));
                  }}
                >
                  <NotificationsIcon filled={selectedPostDetail.isLiked} color={selectedPostDetail.isLiked ? 'var(--like-red)' : 'currentColor'} size={24} />
                </button>
                <button className="action-btn">
                  <CommentIcon size={24} />
                </button>
                <button className="action-btn">
                  <ShareIcon size={24} />
                </button>
              </div>

              <button
                className={`action-btn ${selectedPostDetail.isSaved ? 'saved' : ''}`}
                onClick={() => {
                  toggleSave(selectedPostDetail.id);
                  setSelectedPostDetail(p => ({ ...p, isSaved: !p.isSaved }));
                }}
              >
                <BookmarkIcon filled={selectedPostDetail.isSaved} size={24} />
              </button>
            </div>

            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
              {(selectedPostDetail.likes ?? 0).toLocaleString()} likes
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {selectedPostDetail.timestamp}
            </div>
          </div>

          {/* Comment input form */}
          <form
            onSubmit={handlePostComment}
            style={{
              borderTop: '1px solid var(--border-color)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <EmojiIcon size={20} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="comment-input"
            />
            <button
              type="submit"
              className={`comment-post-btn ${commentText.trim() ? 'active' : ''}`}
            >
              Post
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostDetailModal;
