import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import { ChevronLeftIcon, ChevronRightIcon } from './components/Icons';
import { compressImage } from './utils/imageCompress';

export function Stories() {
  const { stories, profile, addNewStory } = useApp();
  const navigate = useNavigate();
  const trackRef = useRef(null);
  const storyInputRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (trackRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = trackRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [stories]);

  const handleScroll = (direction) => {
    if (trackRef.current) {
      const scrollAmount = direction === 'left' ? -280 : 280;
      trackRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  const handleAddStory = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const compressedFile = await compressImage(file, { maxSize: 1280, quality: 0.85 });
    await addNewStory({ file: compressedFile });
  };

  const totalStories = stories ? stories.length : 0;
  const currentUsername = profile?.username?.trim().toLowerCase() || '';

  const myStories = (stories || []).filter(
    (s) => currentUsername && s.username?.trim().toLowerCase() === currentUsername
  );
  const hasMyStory = myStories.length > 0;
  const myStoriesAllSeen = hasMyStory && myStories.every((s) => s.isViewed);
  const myTargetStory = myStories.find((s) => !s.isViewed) || myStories[0];

  // Group following users' stories into a single profile circle per user
  const groupedFollowingStories = Object.values(
    (stories || []).reduce((acc, story) => {
      const storyUser = story.username?.trim();
      if (!storyUser || (currentUsername && storyUser.toLowerCase() === currentUsername)) {
        return acc;
      }
      const key = storyUser.toLowerCase();
      if (!acc[key]) {
        acc[key] = {
          username: storyUser,
          profilePic: story.profilePic,
          stories: [],
          allViewed: true,
        };
      }
      acc[key].stories.push(story);
      if (!story.isViewed) {
        acc[key].allViewed = false;
      }
      return acc;
    }, {})
  );

  return (
    <div className="stories-container">
      {/* Scroll Left Button */}
      {canScrollLeft && (
        <button
          className="story-nav-btn prev"
          onClick={() => handleScroll('left')}
          aria-label="Scroll left"
        >
          <ChevronLeftIcon size={16} />
        </button>
      )}

      {/* Stories Track */}
      <div className="stories-track" ref={trackRef} onScroll={checkScroll}>
        {/* Your Story item */}
        <div className="story-item">
          <div style={{ position: 'relative' }}>
            <div
              className={`story-ring ${hasMyStory && myStoriesAllSeen ? 'seen' : ''}`}
              style={{
                cursor: 'pointer',
                ...(hasMyStory ? {} : { background: 'var(--border-color)', padding: '1.5px' }),
              }}
              onClick={() => {
                if (hasMyStory && myTargetStory) {
                  navigate(`/story/${myTargetStory.id}/${totalStories}`);
                } else {
                  storyInputRef.current?.click();
                }
              }}
            >
              <div className="story-ring-inner">
                {profile?.profilePic ? (
                  <img
                    src={profile.profilePic}
                    alt="Your story"
                    className="story-img"
                  />
                ) : (
                  <div
                    className="story-img"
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
              </div>
            </div>
            <input
              ref={storyInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAddStory}
            />
            <button
              type="button"
              className="story-add-badge"
              aria-label="Add story"
              title="Add story"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                storyInputRef.current?.click();
              }}
              style={{ zIndex: 10, cursor: 'pointer', padding: 0 }}
            >
              <i className="bi bi-plus" style={{ fontSize: '13px', lineHeight: 1 }}></i>
            </button>
          </div>
          <span className="story-username">Your story</span>
        </div>

        {/* Following Users' Stories (single profile picture per user) */}
        {groupedFollowingStories.map((group) => {
          const targetStory = group.stories.find((s) => !s.isViewed) || group.stories[0];
          return (
            <div
              key={group.username}
              className="story-item"
              onClick={() => navigate(`/story/${targetStory.id}/${totalStories}`)}
            >
              <div className={`story-ring ${group.allViewed ? 'seen' : ''}`}>
                <div className="story-ring-inner">
                  {group.profilePic ? (
                    <img
                      src={group.profilePic}
                      alt={group.username}
                      className="story-img"
                    />
                  ) : (
                    <div
                      className="story-img"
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
                </div>
              </div>
              <span className="story-username">{group.username}</span>
            </div>
          );
        })}
      </div>

      {/* Scroll Right Button */}
      {canScrollRight && (
        <button
          className="story-nav-btn next"
          onClick={() => handleScroll('right')}
          aria-label="Scroll right"
        >
          <ChevronRightIcon size={16} />
        </button>
      )}
    </div>
  );
}

export default Stories;
