import React from 'react';
import Sidebar from './Sidebar';
import Feed from './Feed';
import Suggestions from './Suggestions';
import CreatePostModal from './components/CreatePostModal';
import NotificationsPopover from './components/NotificationsPopover';
import PostOptionsModal from './components/PostOptionsModal';
import EditProfileModal from './components/EditProfileModal';
import FollowersModal from './components/FollowersModal';
import FollowingModal from './components/FollowingModal';
import PostDetailModal from './components/PostDetailModal';
import ToastContainer from './components/ToastContainer';
import SeoHead from './components/common/SeoHead';

export function App() {
  return (
    <div className="app-container">
      <SeoHead
        title="Home Feed • Instagram"
        description="Explore your personalized Instagram feed with photos, stories, and updates from people you follow."
        canonical="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Instagram Home Feed',
          description:
            'Personalized social media feed featuring photos, stories, and updates from followed accounts.',
          url: `${window.location.origin}/`,
        }}
      />
      <Sidebar />

      <main className="main-content">
        <div className="feed-layout">
          <Feed />
          <Suggestions />
        </div>
      </main>

      {/* Global Modals & Notifications */}
      <CreatePostModal />
      <NotificationsPopover />
      <PostOptionsModal />
      <EditProfileModal />
      <FollowersModal />
      <FollowingModal />
      <PostDetailModal />
      <ToastContainer />
    </div>
  );
}

export default App;
