import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  NotificationsIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  EmojiIcon,
  DotsIcon
} from './Icons';

export const PostCard = ({ post }) => {
  const navigate = useNavigate();
  const {
    stories,
    toggleLike,
    toggleSave,
    addComment,
    setOptionsModalPost,
    showToast
  } = useApp();

  const [commentInput, setCommentInput] = useState('');
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);

  const commentInputRef = useRef(null);

  // Double tap / double click to like
  const handleMediaDoubleClick = () => {
    if (!post.isLiked) {
      toggleLike(post.id);
    }
    setShowHeartBurst(true);
    setTimeout(() => {
      setShowHeartBurst(false);
    }, 850);
  };

  const handleShareClick = () => {
    navigator.clipboard?.writeText(window.location.origin);
    showToast("Post link copied to clipboard!");
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(post.id, commentInput);
    setCommentInput('');
  };

  const commentsList = post.commentsList || [];
  const displayComments = showAllComments ? commentsList : commentsList.slice(0, 2);

  const authorStory = (stories || []).find((s) => s.username === post.username);

  return (
    <article className="post-card">
      {/* Header */}
      <div className="post-header">
        <div
          className="post-author"
          onClick={() => navigate(`/profile/${post.username}`)}
        >
          <div
            className={`post-avatar-ring ${authorStory ? '' : 'no-story'}`}
            onClick={(e) => {
              if (authorStory) {
                e.stopPropagation();
                navigate(`/story/${authorStory.id}/${stories.length}`);
              }
            }}
          >
            {post.profilePic ? (
              <img
                src={post.profilePic}
                alt={post.username}
                className="post-avatar"
              />
            ) : (
              <div
                className="post-avatar"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)'
                }}
              >
                <i className="bi bi-person-fill" style={{ fontSize: '16px' }}></i>
              </div>
            )}
          </div>
          <div className="post-author-info">
            <div className="post-username-row">
              <span className="post-username">{post.username}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>•</span>
              <span className="post-time">{post.timestamp || '2h'}</span>
            </div>
            {post.location && (
              <span className="post-location">{post.location}</span>
            )}
          </div>
        </div>

        <button
          className="post-options-btn"
          onClick={() => setOptionsModalPost(post)}
          aria-label="More options"
        >
          <DotsIcon size={18} />
        </button>
      </div>

      {/* Media */}
      <div className="post-media-container" onDoubleClick={handleMediaDoubleClick}>
        <img
          src={post.image}
          alt={`Post by ${post.username}`}
          className="post-media-img"
          loading="lazy"
          decoding="async"
        />

        {/* Double-tap animated heart pop */}
        <div className={`big-heart-overlay ${showHeartBurst ? 'animate' : ''}`}>
          <svg width="90" height="90" viewBox="0 0 24 24" fill="#ffffff">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      </div>

      {/* Actions Toolbar */}
      <div className="post-actions">
        <div className="post-actions-left">
          <button
            className={`action-btn ${post.isLiked ? 'liked' : ''}`}
            onClick={() => toggleLike(post.id)}
            aria-label={post.isLiked ? 'Unlike' : 'Like'}
          >
            <NotificationsIcon
              filled={post.isLiked}
              color={post.isLiked ? 'var(--like-red)' : 'currentColor'}
              size={24}
            />
          </button>

          <button
            className="action-btn"
            onClick={() => commentInputRef.current?.focus()}
            aria-label="Comment"
          >
            <CommentIcon size={24} />
          </button>

          <button
            className="action-btn"
            onClick={handleShareClick}
            aria-label="Share"
          >
            <ShareIcon size={24} />
          </button>
        </div>

        <button
          className={`action-btn ${post.isSaved ? 'saved' : ''}`}
          onClick={() => toggleSave(post.id)}
          aria-label={post.isSaved ? 'Remove bookmark' : 'Bookmark post'}
        >
          <BookmarkIcon
            filled={post.isSaved}
            color={post.isSaved ? 'currentColor' : 'currentColor'}
            size={24}
          />
        </button>
      </div>

      {/* Post Details */}
      <div className="post-details">
        {/* Likes Count */}
        <div
          className="post-likes"
          onClick={() => showToast(`${(post.likes ?? 0).toLocaleString()} people liked this`)}
        >
          {(post.likes ?? 0).toLocaleString()} likes
        </div>

        {/* Caption */}
        <div className="post-caption">
          <span className="caption-author">{post.username}</span>
          <span>
            {isExpanded || (post.caption || '').length <= 90
              ? (post.caption || '')
              : `${(post.caption || '').slice(0, 90)}... `}
          </span>
          {(post.caption || '').length > 90 && !isExpanded && (
            <span
              style={{ color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 500 }}
              onClick={() => setIsExpanded(true)}
            >
              more
            </span>
          )}

          {/* Hashtags */}
          {post.hashtags && post.hashtags.length > 0 && (
            <div style={{ marginTop: '4px' }}>
              {post.hashtags.map((tag, i) => (
                <span key={i} className="hashtag" style={{ marginRight: '6px' }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Comments Section */}
        {commentsList.length > 2 && (
          <span
            className="view-comments-btn"
            onClick={() => setShowAllComments(!showAllComments)}
          >
            {showAllComments
              ? 'Hide comments'
              : `View all ${post.comments || commentsList.length} comments`}
          </span>
        )}

        {displayComments.length > 0 && (
          <div className="comments-list">
            {displayComments.map((c, i) => (
              <div key={c.id || i} className="comment-row">
                <div className="comment-content">
                  <span className="comment-author">{c.username}</span>
                  <span>{c.text}</span>
                </div>
                <button className="comment-like-btn" aria-label="Like comment">
                  <i className="bi bi-heart"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Comment Row */}
      <form className="post-add-comment" onSubmit={handleCommentSubmit}>
        <EmojiIcon size={20} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Add a comment..."
          className="comment-input"
          ref={commentInputRef}
          value={commentInput}
          onChange={(e) => setCommentInput(e.target.value)}
        />
        <button
          type="submit"
          className={`comment-post-btn ${commentInput.trim() ? 'active' : ''}`}
        >
          Post
        </button>
      </form>
    </article>
  );
};

export default PostCard;
