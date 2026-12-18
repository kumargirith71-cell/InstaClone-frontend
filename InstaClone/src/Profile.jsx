import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import { userService, postService, highlightService } from './services/api';
import Sidebar from './Sidebar';
import {
  GridIcon,
  BookmarkIcon,
  TaggedIcon,
  VerifiedBadge,
  NotificationsIcon,
  CommentIcon
} from './components/Icons';
import CreatePostModal from './components/CreatePostModal';
import NotificationsPopover from './components/NotificationsPopover';
import EditProfileModal from './components/EditProfileModal';
import FollowersModal from './components/FollowersModal';
import FollowingModal from './components/FollowingModal';
import PostDetailModal from './components/PostDetailModal';
import PostOptionsModal from './components/PostOptionsModal';
import ToastContainer from './components/ToastContainer';
import AddHighlightModal from './components/AddHighlightModal';
import SeoHead from './components/common/SeoHead';
import { compressImage } from './utils/imageCompress';

export function Profile() {
  const { username: routeUsername } = useParams();
  const navigate = useNavigate();
  const {
    profile,
    posts,
    stories,
    followers,
    highlights,
    deleteHighlight,
    toggleFollow,
    addNewStory,
    setIsEditProfileOpen,
    setIsFollowersOpen,
    setIsFollowingOpen,
    setSelectedPostDetail,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'saved' | 'tagged'
  const [isAddHighlightOpen, setIsAddHighlightOpen] = useState(false);

  const isOwnProfile = !routeUsername || routeUsername === profile?.username;
  const [viewedUser, setViewedUser] = useState(null);
  const [viewedPosts, setViewedPosts] = useState([]);
  const [viewedHighlights, setViewedHighlights] = useState([]);
  const [viewedFollowingList, setViewedFollowingList] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const postsRef = useRef(posts);
  const storyInputRef = useRef(null);
  useEffect(() => {
    postsRef.current = posts;
  }, [posts]);

  useEffect(() => {
    if (isOwnProfile) return;

    let isMounted = true;
    const loadProfile = async () => {
      setLoadingProfile(true);
      setActiveTab('posts');

      const [userRes, postsRes, hlRes] = await Promise.allSettled([
        userService.getUserByUsername(routeUsername),
        postService.getPostsByUsername(routeUsername),
        highlightService.getUserHighlights(routeUsername),
      ]);

      if (!isMounted) return;
      if (userRes.status === 'fulfilled' && userRes.value?.data) {
        setViewedUser(userRes.value.data);
      } else {
        setViewedUser(null);
      }
      if (postsRes.status === 'fulfilled' && Array.isArray(postsRes.value?.data)) {
        setViewedPosts(postsRes.value.data);
      } else {
        setViewedPosts((postsRef.current || []).filter((p) => p.username === routeUsername));
      }
      if (hlRes.status === 'fulfilled' && Array.isArray(hlRes.value?.data)) {
        setViewedHighlights(hlRes.value.data);
      } else {
        setViewedHighlights([]);
      }
      setLoadingProfile(false);
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [routeUsername, isOwnProfile]);

  const displayedProfile = isOwnProfile ? profile : viewedUser;
  const postsById = new Map((posts || []).map((p) => [String(p.id), p]));
  const userPosts = isOwnProfile
    ? posts.filter((p) => p.username === profile?.username)
    : viewedPosts.map((vp) => postsById.get(String(vp.id)) || vp);
  const savedPosts = isOwnProfile ? posts.filter((p) => p.isSaved) : [];

  const userHighlights = isOwnProfile
    ? (highlights || []).filter((h) => !h.username || h.username === profile?.username)
    : viewedHighlights;

  const userStories = (stories || []).filter(
    (s) => s.username === displayedProfile?.username
  );
  const hasActiveStory = userStories.length > 0;

  const handleAvatarClick = () => {
    if (hasActiveStory) {
      navigate(`/story/${userStories[0].id}/${stories.length}`);
    } else if (isOwnProfile) {
      setIsEditProfileOpen(true);
    }
  };

  const handleAddStoryFromProfile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const compressedFile = await compressImage(file, { maxSize: 1280, quality: 0.85 });
    await addNewStory({ file: compressedFile });
  };

  const handleFollowToggle = async () => {
    if (!viewedUser) return;
    const prevFollowing = Boolean(viewedUser.isFollowing);
    const willFollow = !prevFollowing;
    setViewedUser((prev) =>
      prev
        ? {
            ...prev,
            isFollowing: willFollow,
            followersCount: Math.max(
              0,
              (prev.followersCount || 0) + (willFollow ? 1 : -1)
            ),
          }
        : prev
    );
    const ok = await toggleFollow(viewedUser.id, viewedUser.username, prevFollowing);
    if (!ok) {
      setViewedUser((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: prevFollowing,
              followersCount: Math.max(
                0,
                (prev.followersCount || 0) + (prevFollowing ? 1 : -1)
              ),
            }
          : prev
      );
    }
  };

  if (!isOwnProfile && loadingProfile && !viewedUser) {
    return (
      <div className="app-container">
        <SeoHead
          title={routeUsername ? `@${routeUsername} • Instagram` : 'Profile • Instagram'}
          description="Loading Instagram profile."
        />
        <Sidebar />
        <main className="main-content">
          <div className="profile-page-container" style={{ textAlign: 'center', paddingTop: '80px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Loading profile...</span>
          </div>
        </main>
      </div>
    );
  }

  if (!isOwnProfile && !loadingProfile && !viewedUser) {
    return (
      <div className="app-container">
        <SeoHead
          title="User not found • Instagram"
          description="This Instagram profile could not be found."
          robots="noindex, nofollow"
        />
        <Sidebar />
        <main className="main-content">
          <div className="profile-page-container" style={{ textAlign: 'center', paddingTop: '80px' }}>
            <h4 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>User not found</h4>
            <button className="btn-primary-blue" style={{ marginTop: '12px' }} onClick={() => navigate('/')}>
              Back to Home
            </button>
          </div>
        </main>
      </div>
    );
  }

  const profileUsername = displayedProfile?.username || routeUsername || 'user';
  const profileFullName = displayedProfile?.name || profileUsername;
  const profileTitle = displayedProfile?.name
    ? `${profileFullName} (@${profileUsername}) • Instagram`
    : `@${profileUsername} • Instagram`;
  const profileDescription =
    displayedProfile?.bio?.trim() ||
    `See photos and posts from ${profileFullName} (@${profileUsername}) on Instagram.`;
  const profileCanonical = routeUsername
    ? `/profile/${encodeURIComponent(profileUsername)}`
    : '/profile';

  return (
    <div className="app-container">
      <SeoHead
        title={profileTitle}
        description={profileDescription}
        canonical={profileCanonical}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          name: `${profileFullName} (@${profileUsername})`,
          url: `${window.location.origin}${profileCanonical}`,
          mainEntity: {
            '@type': 'Person',
            name: profileFullName,
            alternateName: `@${profileUsername}`,
            description: displayedProfile?.bio?.trim() || undefined,
            image: displayedProfile?.profilePic || undefined,
          },
        }}
      />
      <Sidebar />

      <main className="main-content">
        <div className="profile-page-container">
          {/* Profile Header */}
          <header className="profile-header">
            {/* Avatar (outer story ring ONLY when user has an active 24h story) */}
            <div className="profile-avatar-wrapper">
              {(() => {
                const avatarNode = displayedProfile?.profilePic ? (
                  <img
                    src={displayedProfile.profilePic}
                    alt={displayedProfile?.username}
                    className="profile-avatar-lg"
                    onClick={handleAvatarClick}
                    style={{ cursor: hasActiveStory || isOwnProfile ? 'pointer' : 'default' }}
                  />
                ) : (
                  <div
                    className="profile-avatar-lg"
                    onClick={handleAvatarClick}
                    style={{
                      cursor: hasActiveStory || isOwnProfile ? 'pointer' : 'default',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-muted)',
                      fontSize: '68px',
                    }}
                    title={hasActiveStory ? 'View story' : isOwnProfile ? 'Add profile photo' : ''}
                  >
                    <i className="bi bi-person"></i>
                  </div>
                );

                return (
                  <>
                    {hasActiveStory ? (
                      <div className="profile-avatar-ring" style={{ padding: '4px' }}>
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            padding: '3px',
                            backgroundColor: 'var(--bg-card)',
                          }}
                        >
                          {avatarNode}
                        </div>
                      </div>
                    ) : (
                      avatarNode
                    )}

                    {isOwnProfile && (
                      <>
                        <input
                          ref={storyInputRef}
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={handleAddStoryFromProfile}
                        />
                        <button
                          type="button"
                          title="Add story"
                          aria-label="Add story"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            storyInputRef.current?.click();
                          }}
                          style={{
                            position: 'absolute',
                            bottom: '6px',
                            right: '6px',
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--accent-blue)',
                            color: '#fff',
                            border: '3px solid var(--bg-card)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(37, 99, 235, 0.35)',
                            zIndex: 15,
                            padding: 0,
                          }}
                        >
                          <i className="bi bi-plus" style={{ fontSize: '20px', lineHeight: 1 }}></i>
                        </button>
                      </>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Profile Info */}
            <div className="profile-info">
              {/* Row 1: Username & Actions */}
              <div className="profile-title-row">
                <span className="profile-username-main">{displayedProfile?.username}</span>
                <VerifiedBadge size={18} />

                {isOwnProfile ? (
                  <>
                    <button
                      className="btn-secondary-ig"
                      onClick={() => setIsEditProfileOpen(true)}
                    >
                      Edit profile
                    </button>

                    <button
                      className="btn-secondary-ig"
                      onClick={() => showToast("Stories archive loaded")}
                    >
                      View archive
                    </button>

                    <button
                      style={{ color: 'var(--text-primary)', fontSize: '20px' }}
                      onClick={() => showToast("Settings menu")}
                      aria-label="Settings"
                    >
                      <i className="bi bi-gear-wide"></i>
                    </button>
                  </>
                ) : (
                  <button
                    className={viewedUser?.isFollowing ? 'btn-secondary-ig' : 'btn-primary-blue'}
                    onClick={handleFollowToggle}
                  >
                    {viewedUser?.isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>

              {/* Row 2: Stats */}
              <div className="profile-stats-row">
                <span>
                  <strong className="profile-stat-count">{userPosts.length}</strong> posts
                </span>

                <span
                  style={{ cursor: isOwnProfile ? 'pointer' : 'default' }}
                  onClick={() => isOwnProfile && setIsFollowersOpen(true)}
                >
                  <strong className="profile-stat-count">
                    {isOwnProfile
                      ? (profile?.followersCount ?? followers.length)
                      : (displayedProfile?.followersCount ?? 0)}
                  </strong> followers
                </span>

                <span
                  style={{ cursor: 'pointer' }}
                  onClick={async () => {
                    if (isOwnProfile) {
                      setViewedFollowingList(null);
                      setIsFollowingOpen(true);
                    } else if (displayedProfile?.username) {
                      try {
                        const res = await userService.getUserFollowing(displayedProfile.username);
                        setViewedFollowingList(Array.isArray(res?.data) ? res.data : []);
                      } catch {
                        setViewedFollowingList([]);
                      }
                      setIsFollowingOpen(true);
                    }
                  }}
                >
                  <strong className="profile-stat-count">{displayedProfile?.followingCount ?? 0}</strong> following
                </span>
              </div>

              {/* Row 3: Bio */}
              <div className="profile-bio-section">
                <span className="profile-fullname-bold">{displayedProfile?.name || displayedProfile?.username || ''}</span>
                {displayedProfile?.bio && (
                  <p style={{ whiteSpace: 'pre-line', margin: '4px 0 6px' }}>
                    {displayedProfile.bio}
                  </p>
                )}

                {displayedProfile?.website && (
                  <a
                    href={displayedProfile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="profile-website-link"
                  >
                    <i className="bi bi-link-45deg"></i>
                    {displayedProfile.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
              </div>
            </div>
          </header>

          {/* Highlights Reel (only render when user has highlights or on own profile for '+' button) */}
          {(userHighlights.length > 0 || isOwnProfile) && (
            <div className="profile-highlights">
              {userHighlights.map((h) => (
                <div
                  key={h.id}
                  className="highlight-item"
                  onClick={() => showToast(`Opening highlight: ${h.title}`)}
                  style={{ position: 'relative' }}
                >
                  {isOwnProfile && (
                    <button
                      type="button"
                      title="Delete highlight"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHighlight(h.id);
                      }}
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: '4px',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '50%',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--text-muted)',
                        fontSize: '11px',
                        zIndex: 2,
                      }}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                  <div className="highlight-circle">
                    {h.image ? (
                      <img src={h.image} alt={h.title} />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          backgroundColor: 'var(--bg-elevated)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)',
                          fontSize: '22px',
                        }}
                      >
                        <i className="bi bi-star"></i>
                      </div>
                    )}
                  </div>
                  <span className="highlight-title">{h.title}</span>
                </div>
              ))}

              {/* Instagram New Highlight (+) Button (own profile only) */}
              {isOwnProfile && (
                <div
                  className="highlight-item"
                  onClick={() => setIsAddHighlightOpen(true)}
                  style={{ cursor: 'pointer' }}
                >
                  <div
                    className="highlight-circle"
                    style={{
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-elevated)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <i
                      className="bi bi-plus"
                      style={{ fontSize: '32px', color: 'var(--text-primary)' }}
                    ></i>
                  </div>
                  <span className="highlight-title">New</span>
                </div>
              )}
            </div>
          )}

          {/* Profile Tabs */}
          <div className="profile-tabs">
            <button
              className={`profile-tab ${activeTab === 'posts' ? 'active' : ''}`}
              onClick={() => setActiveTab('posts')}
            >
              <GridIcon size={14} />
              <span>Posts</span>
            </button>

            {isOwnProfile && (
              <button
                className={`profile-tab ${activeTab === 'saved' ? 'active' : ''}`}
                onClick={() => setActiveTab('saved')}
              >
                <BookmarkIcon size={14} />
                <span>Saved</span>
              </button>
            )}

            <button
              className={`profile-tab ${activeTab === 'tagged' ? 'active' : ''}`}
              onClick={() => setActiveTab('tagged')}
            >
              <TaggedIcon size={14} />
              <span>Tagged</span>
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'posts' && (
            <div>
              {userPosts.length > 0 ? (
                <div className="profile-posts-grid">
                  {userPosts.map((post) => (
                    <div
                      key={post.id}
                      className="grid-post-item"
                      onClick={() => setSelectedPostDetail(post)}
                    >
                      <img src={post.image} alt="post" className="grid-post-img" loading="lazy" decoding="async" />
                      <div className="grid-post-overlay">
                        <div className="grid-stat">
                          <NotificationsIcon filled={true} color="#fff" size={18} />
                          <span>{post.likes}</span>
                        </div>
                        <div className="grid-stat">
                          <CommentIcon color="#fff" size={18} />
                          <span>{post.comments || (post.commentsList?.length ?? 0)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                  <GridIcon size={44} color="var(--text-muted)" />
                  <h5 style={{ marginTop: '12px', color: 'var(--text-primary)', fontWeight: 600 }}>No Posts Yet</h5>
                  <p style={{ fontSize: '13.5px' }}>When you share photos, they will appear on your profile.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'saved' && (
            <div>
              {savedPosts.length > 0 ? (
                <div className="profile-posts-grid">
                  {savedPosts.map((post) => (
                    <div
                      key={post.id}
                      className="grid-post-item"
                      onClick={() => setSelectedPostDetail(post)}
                    >
                      <img src={post.image} alt="saved post" className="grid-post-img" loading="lazy" decoding="async" />
                      <div className="grid-post-overlay">
                        <div className="grid-stat">
                          <NotificationsIcon filled={true} color="#fff" size={18} />
                          <span>{post.likes}</span>
                        </div>
                        <div className="grid-stat">
                          <CommentIcon color="#fff" size={18} />
                          <span>{post.comments || 0}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                  <BookmarkIcon size={44} color="var(--text-muted)" />
                  <h5 style={{ marginTop: '12px', color: 'var(--text-primary)', fontWeight: 600 }}>Save posts</h5>
                  <p style={{ fontSize: '13.5px' }}>
                    Save photos and videos that you want to see again. No one is notified, and only you can see what you've saved.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tagged' && (
            <div style={{ textAlign: 'center', padding: '70px 0', color: 'var(--text-muted)' }}>
              <div
                style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '50%',
                  border: '2px solid var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}
              >
                <TaggedIcon size={28} color="var(--text-primary)" />
              </div>
              <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '24px' }}>Photos of you</h4>
              <p style={{ fontSize: '14px', maxWidth: '350px', margin: '8px auto 0' }}>
                When people tag you in photos, they'll appear here.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Modals & Popovers */}
      <CreatePostModal />
      <NotificationsPopover />
      <EditProfileModal />
      <FollowersModal />
      <FollowingModal
        customList={isOwnProfile ? null : viewedFollowingList}
        title={isOwnProfile ? 'Following' : `${displayedProfile?.username || ''} Following`}
      />
      <PostDetailModal />
      <PostOptionsModal />
      <AddHighlightModal
        isOpen={isAddHighlightOpen}
        onClose={() => setIsAddHighlightOpen(false)}
      />
      <ToastContainer />
    </div>
  );
}

export default Profile;
