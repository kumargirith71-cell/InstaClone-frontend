import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import {
  InstagramLogo,
  CloseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  PauseIcon,
  VolumeIcon,
  MuteIcon,
  NotificationsIcon,
  ShareIcon
} from './components/Icons';
import SeoHead from './components/common/SeoHead';

export function ViewStory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { stories, markStoryViewed, showToast } = useApp();

  const matchedStory = stories.find(s => String(s.id) === String(id)) || stories[0];
  const userStories = useMemo(
    () => (matchedStory ? stories.filter(s => s.username === matchedStory.username) : []),
    [stories, matchedStory]
  );
  const activeIndex = Math.max(
    0,
    userStories.findIndex(s => String(s.id) === String(matchedStory?.id))
  );
  const currentStory = userStories[activeIndex];

  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [heartBurst, setHeartBurst] = useState(false);

  const total = userStories.length;

  const currentStoryId = currentStory?.id;

  // Mark current story as viewed once per story ID (story remains re-watchable anytime within 24h)
  useEffect(() => {
    if (currentStoryId) {
      markStoryViewed(currentStoryId);
    }
  }, [currentStoryId, markStoryViewed]);

  const goToNext = useCallback(() => {
    setProgress(0);
    if (activeIndex < total - 1) {
      navigate(`/story/${userStories[activeIndex + 1].id}/${total}`);
    } else {
      navigate('/');
    }
  }, [activeIndex, total, userStories, navigate]);

  const goToPrev = useCallback(() => {
    setProgress(0);
    if (activeIndex > 0) {
      navigate(`/story/${userStories[activeIndex - 1].id}/${total}`);
    } else {
      navigate('/');
    }
  }, [activeIndex, total, userStories, navigate]);

  // Timer loop for progress bar
  useEffect(() => {
    if (isPaused || !currentStoryId) return;

    const intervalTime = 50; // 50ms ticks
    const step = (intervalTime / 5000) * 100; // 5 seconds total duration

    const timer = setInterval(() => {
      setProgress((prev) => Math.min(100, prev + step));
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPaused, currentStoryId]);

  // Advance when progress reaches 100%
  useEffect(() => {
    if (progress >= 100 && currentStoryId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      goToNext();
    }
  }, [progress, currentStoryId, goToNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'Escape') navigate('/');
      if (e.key === ' ') {
        e.preventDefault();
        setIsPaused(p => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev, navigate]);

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    showToast(`Reply sent to ${currentStory.username}!`);
    setReplyText('');
  };

  const handleReaction = () => {
    setHeartBurst(true);
    showToast(`Reacted with ❤️ to ${currentStory.username}'s story`);
    setTimeout(() => setHeartBurst(false), 900);
  };

  if (!currentStory) {
    return (
      <div className="story-viewer-backdrop">
        <SeoHead
          title="Story not found • Instagram"
          description="This story is no longer available."
          robots="noindex, nofollow"
        />
        <div style={{ color: '#fff', textAlign: 'center' }}>
          <h4>Story not found</h4>
          <button className="btn-primary-blue" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="story-viewer-backdrop">
      <SeoHead
        title={`@${currentStory.username}'s Story • Instagram`}
        description={`View @${currentStory.username}'s ephemeral story on Instagram.`}
        robots="noindex, nofollow"
      />
      {/* Top Left: Instagram Logo */}
      <div className="story-viewer-logo" onClick={() => navigate('/')}>
        <InstagramLogo height={26} color="#ffffff" />
      </div>

      {/* Top Right: Close Button */}
      <button
        className="story-viewer-close-btn"
        onClick={() => navigate('/')}
        aria-label="Close story viewer"
      >
        <CloseIcon size={30} color="#ffffff" />
      </button>

      {/* Story Card Container */}
      <div
        className="story-viewer-card"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Progress Bar Segments */}
        <div className="story-progress-bar-container">
          {userStories.map((s, idx) => {
            let fillWidth = '0%';
            if (idx < activeIndex) fillWidth = '100%';
            else if (idx === activeIndex) fillWidth = `${progress}%`;

            return (
              <div key={s.id || idx} className="story-progress-segment">
                <div
                  className="story-progress-fill"
                  style={{ width: fillWidth }}
                />
              </div>
            );
          })}
        </div>

        {/* Story Header */}
        <div className="story-viewer-header">
          <div className="story-viewer-author">
            <img
              src={currentStory.profilePic || '/images/150.jpg'}
              alt={currentStory.username}
              className="story-viewer-avatar"
            />
            <span className="story-viewer-username">{currentStory.username}</span>
            <span className="story-viewer-time">{currentStory.time || '2h'}</span>
          </div>

          <div className="story-viewer-controls">
            <button
              onClick={(e) => { e.stopPropagation(); setIsPaused(p => !p); }}
              style={{ color: '#fff' }}
              aria-label={isPaused ? "Play story" : "Pause story"}
            >
              {isPaused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); setIsMuted(m => !m); }}
              style={{ color: '#fff' }}
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <MuteIcon size={18} /> : <VolumeIcon size={18} />}
            </button>
          </div>
        </div>

        {/* Story Media */}
        <img
          src={currentStory.image}
          alt={`Story by ${currentStory.username}`}
          className="story-viewer-media"
        />

        {/* Floating Heart Burst */}
        <div className={`big-heart-overlay ${heartBurst ? 'animate' : ''}`}>
          <svg width="100" height="100" viewBox="0 0 24 24" fill="#ff3040">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>

        {/* Left / Right click trigger areas */}
        <div
          style={{
            position: 'absolute',
            top: '60px',
            bottom: '70px',
            left: 0,
            width: '35%',
            zIndex: 15,
            cursor: 'pointer'
          }}
          onClick={(e) => { e.stopPropagation(); goToPrev(); }}
        />
        <div
          style={{
            position: 'absolute',
            top: '60px',
            bottom: '70px',
            right: 0,
            width: '65%',
            zIndex: 15,
            cursor: 'pointer'
          }}
          onClick={(e) => { e.stopPropagation(); goToNext(); }}
        />

        {/* Bottom Reply Bar */}
        <div className="story-viewer-footer">
          <form
            onSubmit={handleSendReply}
            style={{ flex: 1, display: 'flex', alignItems: 'center' }}
          >
            <input
              type="text"
              placeholder={`Reply to ${currentStory.username}...`}
              className="story-reply-input"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
            />
          </form>

          <button
            className="story-reaction-btn"
            onClick={handleReaction}
            aria-label="Send heart reaction"
          >
            <NotificationsIcon filled={true} color="#ff3040" size={24} />
          </button>

          <button
            className="story-reaction-btn"
            onClick={() => showToast("Share story via Direct Message")}
            aria-label="Share story"
          >
            <ShareIcon size={24} color="#fff" />
          </button>
        </div>

        {/* Outer Prev & Next Buttons */}
        {activeIndex > 0 && (
          <button
            className="story-viewer-nav-btn prev"
            onClick={(e) => { e.stopPropagation(); goToPrev(); }}
            aria-label="Previous story"
          >
            <ChevronLeftIcon size={22} color="#000" />
          </button>
        )}

        {activeIndex < total - 1 && (
          <button
            className="story-viewer-nav-btn next"
            onClick={(e) => { e.stopPropagation(); goToNext(); }}
            aria-label="Next story"
          >
            <ChevronRightIcon size={22} color="#000" />
          </button>
        )}
      </div>
    </div>
  );
}

export default ViewStory;
