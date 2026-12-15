import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const PostOptionsModal = () => {
  const navigate = useNavigate();
  const {
    optionsModalPost,
    setOptionsModalPost,
    showToast,
    profile,
    following,
    deletePost,
    toggleFollow,
  } = useApp();

  if (!optionsModalPost) return null;

  const isMyPost = Boolean(
    (profile?.id != null &&
      optionsModalPost.userId != null &&
      String(profile.id) === String(optionsModalPost.userId)) ||
      (profile?.username && optionsModalPost.username === profile.username)
  );

  const isFollowingAuthor = (following || []).some(
    (u) =>
      (optionsModalPost.userId != null && String(u.id) === String(optionsModalPost.userId)) ||
      (optionsModalPost.username && u.username === optionsModalPost.username)
  );

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      deletePost(optionsModalPost.id);
      setOptionsModalPost(null);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.origin);
    showToast("Link copied to clipboard!");
    setOptionsModalPost(null);
  };

  const handleAction = (message) => {
    showToast(message);
    setOptionsModalPost(null);
  };

  const handleFollowToggle = () => {
    const targetUserId = optionsModalPost.userId;
    const targetUsername = optionsModalPost.username;
    setOptionsModalPost(null);

    if (targetUserId == null || targetUserId === '') {
      if (targetUsername) {
        navigate(`/profile/${targetUsername}`);
      } else {
        showToast('Unable to update follow status for this post.');
      }
      return;
    }

    toggleFollow(targetUserId, targetUsername, isFollowingAuthor);
  };

  return (
    <div className="modal-overlay" onClick={() => setOptionsModalPost(null)}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '400px', borderRadius: '14px', textAlign: 'center' }}
        onClick={(e) => e.stopPropagation()}
      >
        {isMyPost && (
          <button
            style={{
              padding: '14px',
              borderBottom: '1px solid var(--border-color)',
              color: 'var(--like-red)',
              fontWeight: 700,
              fontSize: '14px'
            }}
            onClick={handleDelete}
          >
            Delete post
          </button>
        )}

        {!isMyPost && (
          <>
            <button
              style={{
                padding: '14px',
                borderBottom: '1px solid var(--border-color)',
                color: 'var(--like-red)',
                fontWeight: 700,
                fontSize: '14px'
              }}
              onClick={() => handleAction("Report submitted. Thank you for keeping Instagram safe.")}
            >
              Report
            </button>

            <button
              style={{
                padding: '14px',
                borderBottom: '1px solid var(--border-color)',
                color: isFollowingAuthor ? 'var(--like-red)' : 'var(--accent-blue)',
                fontWeight: 700,
                fontSize: '14px'
              }}
              onClick={handleFollowToggle}
            >
              {isFollowingAuthor ? 'Unfollow' : 'Follow'}
            </button>
          </>
        )}

        <button
          style={{
            padding: '14px',
            borderBottom: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            fontSize: '14px'
          }}
          onClick={() => handleAction("Added to Favorites")}
        >
          Add to favorites
        </button>

        <button
          style={{
            padding: '14px',
            borderBottom: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            fontSize: '14px'
          }}
          onClick={handleCopyLink}
        >
          Copy link
        </button>

        <button
          style={{
            padding: '14px',
            color: 'var(--text-primary)',
            fontSize: '14px'
          }}
          onClick={() => setOptionsModalPost(null)}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PostOptionsModal;
