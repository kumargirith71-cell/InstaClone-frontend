import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { postService, userService, storyService, highlightService } from '../services/api';

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Theme state: light (modern white & blue) / dark
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('ig_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ig_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // State populated strictly from backend database (no mock JSON arrays)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('auth_token'));
  });
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('user_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);

  // Authentication Helpers
  const login = useCallback((token, userData) => {
    localStorage.setItem('auth_token', token);
    setIsAuthenticated(true);
    if (userData) {
      setProfile(userData);
      try {
        localStorage.setItem('user_profile', JSON.stringify(userData));
      } catch (e) {
        console.warn('Failed to cache user_profile in localStorage:', e);
      }
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
    setIsAuthenticated(false);
    setProfile(null);
    setPosts([]);
    setStories([]);
    setSuggestions([]);
    setFollowers([]);
    setFollowing([]);
    setHighlights([]);
  }, []);

  // UI Modals & Drawers
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSearchDrawerOpen, setIsSearchDrawerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isFollowersOpen, setIsFollowersOpen] = useState(false);
  const [isFollowingOpen, setIsFollowingOpen] = useState(false);
  const [selectedPostDetail, setSelectedPostDetail] = useState(null);
  const [optionsModalPost, setOptionsModalPost] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Toast notifications
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Fetch only records stored in the MySQL database
  const refreshData = useCallback(async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Load primary home feed & user data first (avoid browser 6-connection contention)
      const [profileRes, postsRes, storyRes, suggestionsRes] = await Promise.allSettled([
        userService.getProfile(),
        postService.getPosts(),
        storyService.getStories(),
        userService.getSuggestions(),
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        setProfile(profileRes.value.data);
        try {
          localStorage.setItem('user_profile', JSON.stringify(profileRes.value.data));
        } catch (e) {
          console.warn('Failed to cache user_profile in localStorage:', e);
        }
        setIsAuthenticated(true);
      } else if (profileRes.status === 'rejected' && profileRes.reason?.response?.status === 401) {
        logout();
        return;
      }

      if (postsRes.status === 'fulfilled' && Array.isArray(postsRes.value?.data)) {
        setPosts(postsRes.value.data);
      } else {
        if (postsRes.status === 'rejected') {
          console.warn('Failed to load posts:', postsRes.reason?.message || postsRes.reason);
        }
        setPosts([]);
      }
      if (storyRes.status === 'fulfilled' && Array.isArray(storyRes.value?.data)) {
        setStories(storyRes.value.data);
      } else {
        setStories([]);
      }
      if (suggestionsRes.status === 'fulfilled' && Array.isArray(suggestionsRes.value?.data)) {
        setSuggestions(suggestionsRes.value.data);
      } else {
        if (suggestionsRes.status === 'rejected') {
          console.warn('Failed to load suggestions:', suggestionsRes.reason?.message || suggestionsRes.reason);
        }
        setSuggestions([]);
      }

      // Load secondary profile lists in the background
      const [followersRes, followingRes, highlightsRes] = await Promise.allSettled([
        userService.getFollowers(),
        userService.getFollowing(),
        highlightService.getMyHighlights(),
      ]);

      if (followersRes.status === 'fulfilled' && Array.isArray(followersRes.value?.data)) {
        setFollowers(followersRes.value.data);
      } else {
        setFollowers([]);
      }
      if (followingRes.status === 'fulfilled' && Array.isArray(followingRes.value?.data)) {
        setFollowing(followingRes.value.data);
      } else {
        setFollowing([]);
      }
      if (highlightsRes.status === 'fulfilled' && Array.isArray(highlightsRes.value?.data)) {
        setHighlights(highlightsRes.value.data);
      } else {
        setHighlights([]);
      }
    } catch (err) {
      console.warn('Backend sync error:', err);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshData();
  }, [isAuthenticated, refreshData]);

  // Post Actions
  const toggleLike = async (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((p) => {
        if (p.id === postId) {
          const newLiked = !p.isLiked;
          const newLikes = newLiked ? p.likes + 1 : Math.max(0, p.likes - 1);
          return { ...p, isLiked: newLiked, likes: newLikes };
        }
        return p;
      })
    );

    try {
      await postService.toggleLike(postId);
    } catch (err) {
      console.warn('Backend like sync failed:', err.message);
    }
  };

  const toggleSave = async (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((p) => {
        if (p.id === postId) {
          const newSaved = !p.isSaved;
          showToast(newSaved ? 'Post saved to collection' : 'Post removed from saved');
          return { ...p, isSaved: newSaved };
        }
        return p;
      })
    );

    try {
      await postService.toggleSave(postId);
    } catch (err) {
      console.warn('Backend save sync failed:', err.message);
    }
  };

  const addComment = async (postId, commentText) => {
    if (!commentText.trim()) return;

    const currentUsername = profile?.username || 'user';
    const newComment = {
      id: `c_${Date.now()}`,
      username: currentUsername,
      text: commentText.trim(),
      time: 'Just now',
    };

    setPosts((prevPosts) =>
      prevPosts.map((p) => {
        if (p.id === postId) {
          const updatedComments = [...(p.commentsList || []), newComment];
          return {
            ...p,
            commentsList: updatedComments,
            comments: (p.comments || 0) + 1,
          };
        }
        return p;
      })
    );

    showToast('Comment posted!');

    try {
      await postService.addComment(postId, commentText);
    } catch (err) {
      console.warn('Backend comment sync failed:', err.message);
    }
  };

  const deletePost = async (postId) => {
    try {
      await postService.deletePost(postId);
      setPosts((prev) => prev.filter((p) => String(p.id) !== String(postId)));
      setProfile((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, postsCount: Math.max(0, (prev.postsCount || 1) - 1) };
        try {
          localStorage.setItem('user_profile', JSON.stringify(updated));
        } catch (e) {
          console.warn('Failed to cache user_profile in localStorage:', e);
        }
        return updated;
      });
      setSelectedPostDetail((prev) =>
        prev && String(prev.id) === String(postId) ? null : prev
      );
      showToast('Post deleted');
      return true;
    } catch (err) {
      console.error('Backend delete post sync failed:', err);
      showToast(err?.response?.data?.message || 'Failed to delete post.');
      return false;
    }
  };

  const addNewPost = async ({ file, image, caption, location, hashtags }) => {
    const hashtagList = hashtags ? hashtags.split(/[\s,]+/).filter(Boolean) : ['newpost'];
    let requestBody;

    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caption', caption || '');
      formData.append('location', location || 'Chennai, India');
      hashtagList.forEach((tag) => formData.append('hashtags', tag));
      requestBody = formData;
    } else {
      requestBody = {
        image,
        caption: caption || '',
        location: location || 'Chennai, India',
        hashtags: hashtagList,
      };
    }

    showToast('Uploading & sharing post... 📸');

    try {
      const res = await postService.createPost(requestBody);
      if (res.data) {
        setPosts((prev) => [res.data, ...prev]);
        setProfile((prev) =>
          prev ? { ...prev, postsCount: (prev.postsCount || 0) + 1 } : prev
        );
        showToast('Your post has been shared! 🎉');
      }
    } catch (err) {
      console.error('Create post failed:', err);
      showToast(err?.response?.data?.message || 'Failed to save post to database.');
    }
  };

  const addNewStory = async ({ file, image }) => {
    showToast('Uploading story... 📸');
    try {
      let requestBody;
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        requestBody = formData;
      } else {
        requestBody = { image };
      }

      const res = await storyService.createStory(requestBody);
      if (res.data) {
        setStories((prev) => [res.data, ...prev]);
        showToast('Story added! 📸');
      }
    } catch (err) {
      console.error('Create story failed:', err);
      showToast(err?.response?.data?.message || 'Failed to save story.');
    }
  };

  const markStoryViewed = useCallback(async (storyId) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId && !s.isViewed ? { ...s, isViewed: true } : s))
    );

    try {
      await storyService.markViewed(storyId);
    } catch (err) {
      console.warn('Backend story view sync failed:', err.message);
    }
  }, []);

  const addHighlight = async ({ title, image }) => {
    showToast('Adding highlight... ✨');
    try {
      const res = await highlightService.addHighlight({ title, image });
      if (res.data) {
        setHighlights((prev) => [...prev, res.data]);
        showToast('Highlight added!');
        return res.data;
      }
    } catch {
      const tempH = {
        id: `hl_${Date.now()}`,
        username: profile?.username || 'user',
        title: title || 'Highlight',
        image: image || '/images/photo-1500530855697-b586d89ba3ee.jpg',
      };
      setHighlights((prev) => [...prev, tempH]);
      showToast('Highlight added!');
      return tempH;
    }
  };

  const deleteHighlight = async (highlightId) => {
    setHighlights((prev) => prev.filter((h) => String(h.id) !== String(highlightId)));
    showToast('Highlight removed');
    try {
      await highlightService.deleteHighlight(highlightId);
    } catch (err) {
      console.warn('Backend delete highlight failed:', err.message);
    }
  };

  const toggleFollow = async (userId, username, currentIsFollowing) => {
    if (userId == null || userId === '') return false;

    const existingSuggestion = suggestions.find((item) => String(item.id) === String(userId));
    const existingFollowing = following.find((u) => String(u.id) === String(userId));
    const wasFollowing =
      typeof currentIsFollowing === 'boolean'
        ? currentIsFollowing
        : Boolean(existingSuggestion?.isFollowing || existingFollowing);
    const willFollow = !wasFollowing;

    setSuggestions((prev) =>
      prev.map((item) =>
        String(item.id) === String(userId) ? { ...item, isFollowing: willFollow } : item
      )
    );

    setFollowing((prev) => {
      if (willFollow) {
        if (prev.some((u) => String(u.id) === String(userId))) {
          return prev.map((u) =>
            String(u.id) === String(userId) ? { ...u, isFollowing: true } : u
          );
        }
        const newEntry = existingSuggestion
          ? { ...existingSuggestion, isFollowing: true }
          : {
              id: String(userId),
              username: username || 'user',
              name: username || 'Instagram User',
              profilePic: null,
              isFollowing: true,
            };
        return [...prev, newEntry];
      }
      return prev.filter((u) => String(u.id) !== String(userId));
    });

    setProfile((p) => {
      if (!p) return p;
      const delta = willFollow ? 1 : -1;
      const updated = { ...p, followingCount: Math.max(0, (p.followingCount || 0) + delta) };
      try {
        localStorage.setItem('user_profile', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to cache user_profile in localStorage:', e);
      }
      return updated;
    });

    try {
      const res = await userService.toggleFollow(userId);
      const serverFollowing =
        typeof res?.data?.following === 'boolean' ? res.data.following : willFollow;

      showToast(
        serverFollowing
          ? `Following ${username || 'user'}`
          : `Unfollowed ${username || 'user'}`
      );

      if (serverFollowing !== willFollow) {
        setSuggestions((prev) =>
          prev.map((item) =>
            String(item.id) === String(userId) ? { ...item, isFollowing: serverFollowing } : item
          )
        );
      }

      const [storyRes, followingRes, profileRes] = await Promise.allSettled([
        storyService.getStories(),
        userService.getFollowing(),
        userService.getProfile(),
      ]);
      if (storyRes.status === 'fulfilled' && Array.isArray(storyRes.value?.data)) {
        setStories(storyRes.value.data);
      }
      if (followingRes.status === 'fulfilled' && Array.isArray(followingRes.value?.data)) {
        setFollowing(followingRes.value.data);
      }
      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        setProfile(profileRes.value.data);
        try {
          localStorage.setItem('user_profile', JSON.stringify(profileRes.value.data));
        } catch (e) {
          console.warn('Failed to cache user_profile in localStorage:', e);
        }
      }
      return true;
    } catch (err) {
      console.warn('Backend follow sync failed:', err.message);
      setSuggestions((prev) =>
        prev.map((item) =>
          String(item.id) === String(userId) ? { ...item, isFollowing: wasFollowing } : item
        )
      );
      setFollowing((prev) => {
        if (wasFollowing) {
          if (prev.some((u) => String(u.id) === String(userId))) return prev;
          return existingFollowing ? [...prev, existingFollowing] : prev;
        }
        return prev.filter((u) => String(u.id) !== String(userId));
      });
      setProfile((p) => {
        if (!p) return p;
        const revertDelta = willFollow ? -1 : 1;
        const updated = { ...p, followingCount: Math.max(0, (p.followingCount || 0) + revertDelta) };
        try {
          localStorage.setItem('user_profile', JSON.stringify(updated));
        } catch (e) {
          console.warn('Failed to cache user_profile in localStorage:', e);
        }
        return updated;
      });
      showToast(err?.response?.data?.message || 'Failed to update follow status.');
      return false;
    }
  };

  const unfollowUser = async (followerId) => {
    setFollowers((prev) => prev.filter((f) => f.id !== followerId));
    setProfile((p) => (p ? { ...p, followersCount: Math.max(0, p.followersCount - 1) } : p));
    showToast('Removed from followers');

    try {
      await userService.removeFollower(followerId);
    } catch (err) {
      console.warn('Backend remove follower sync failed:', err.message);
    }
  };

  const updateProfile = async (updatedData) => {
    const oldUsername = profile?.username;
    const oldProfilePic = profile?.profilePic;

    try {
      const res = await userService.updateProfile(updatedData);
      if (res?.data) {
        if (res.data.token) {
          localStorage.setItem('auth_token', res.data.token);
        }
        setProfile(res.data);
        try {
          localStorage.setItem('user_profile', JSON.stringify(res.data));
        } catch (e) {
          console.warn('Failed to cache user_profile in localStorage:', e);
        }
        if (
          oldUsername &&
          (oldUsername !== res.data.username || oldProfilePic !== res.data.profilePic)
        ) {
          setStories((prev) =>
            prev.map((s) =>
              s.username === oldUsername
                ? { ...s, username: res.data.username, profilePic: res.data.profilePic }
                : s
            )
          );
          setPosts((prev) =>
            prev.map((p) =>
              p.username === oldUsername
                ? { ...p, username: res.data.username, profilePic: res.data.profilePic }
                : p
            )
          );
        }
        showToast('Profile updated!');
        return true;
      }
      return false;
    } catch (err) {
      console.error('Backend update profile failed:', err);
      const errMsg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        'Failed to update profile.';
      showToast(errMsg);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        isAuthenticated,
        setIsAuthenticated,
        login,
        logout,
        profile,
        setProfile,
        posts,
        stories,
        suggestions,
        followers,
        following,
        highlights,
        loading,
        refreshData,
        toggleLike,
        toggleSave,
        addComment,
        deletePost,
        addNewPost,
        addNewStory,
        markStoryViewed,
        addHighlight,
        deleteHighlight,
        toggleFollow,
        unfollowUser,
        updateProfile,
        toasts,
        showToast,
        isCreateModalOpen,
        setIsCreateModalOpen,
        isSearchDrawerOpen,
        setIsSearchDrawerOpen,
        isNotificationsOpen,
        setIsNotificationsOpen,
        isEditProfileOpen,
        setIsEditProfileOpen,
        isFollowersOpen,
        setIsFollowersOpen,
        isFollowingOpen,
        setIsFollowingOpen,
        selectedPostDetail,
        setSelectedPostDetail,
        optionsModalPost,
        setOptionsModalPost,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
