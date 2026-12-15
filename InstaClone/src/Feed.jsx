import React from 'react';
import Stories from './Stories';
import Posts from './Posts';

export function Feed() {
  return (
    <div className="feed-column">
      <Stories />
      <Posts />
    </div>
  );
}

export default Feed;
