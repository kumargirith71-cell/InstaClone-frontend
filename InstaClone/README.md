# Instagram Web Clone — Complete UI/UX & Frontend Overhaul

A modern, pixel-perfect, responsive Instagram web clone built with **React 19**, **Vite**, and a custom **Instagram Design System**. Designed and engineered to match Instagram Web's exact visual aesthetics, micro-interactions, dark/light themes, and responsive layouts.

---

## ✨ Features & UI/UX Highlights

### 🎨 Authentic Instagram Design System
- **Dark Mode by Default & Light Mode Switcher**: Toggleable anytime from the `More` menu in the sidebar (`Switch appearance`) with instant theme change and persistence in `localStorage`.
- **Typography & Geometry**: Uses Google Fonts Inter & system font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto...`), authentic border colors (`#262626` / `#dbdbdb`), Instagram interactive blue (`#0095f6`), and heart red (`#ff3040`).
- **Custom SVG Icons**: Pixel-perfect SVG icon collection tailored to Instagram's exact stroke weights and geometry (Home, Search, Explore, Reels, Messages, Notifications, Create, Bookmark, Comment, Share, Emoji, Dots, Threads, Menu, Verified badge).
- **Responsive Navigation**: Full 244px sidebar on desktop, slim 76px icon sidebar on tablets, and fixed bottom navigation bar on mobile viewports.

### 📸 Stories Experience
- **Interactive Story Carousel**: Horizontal scrollable tray with smooth scroll chevron navigation buttons (`<` and `>`).
- **Multi-color Rainbow Gradient Rings**: Authentic Instagram gradients (`linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)`) for unviewed stories and muted gray for viewed stories.
- **Your Story (+)**: Current user story avatar with quick file upload badge to add stories.
- **Fullscreen Story Viewer (`/story/:id/:tot`)**:
  - Segmented progress bar with real-time 5-second automatic progression.
  - Creator info, time ago, pause/play toggle, and mute/unmute control.
  - Left & right navigation click zones and outer chevron buttons.
  - Keyboard controls (`ArrowLeft`, `ArrowRight`, `Space` to pause, `Escape` to close).
  - Bottom reply input with send action and interactive floating heart burst reaction.

### 📰 Feed & Post Interactions
- **Card Layout**: Standard Instagram 470px width cards with rounded corners and subtle borders.
- **Header**: Author avatar with story ring, username, location pin, timestamp with dot separator, and three-dots options menu (`PostOptionsModal`).
- **Double-Tap / Double-Click to Like**: Heart explosion animation centered on the image.
- **Interactive Action Bar**:
  - Heart button with pop animation and red fill state; dynamically updates like counts (+1 / -1).
  - Comment button to focus input.
  - Share button with automatic clipboard copy.
  - Bookmark/Save button that updates the user's saved collection.
- **Captions & Hashtags**: Author username in bold, hashtag highlights in accent blue, and expandable `... more` toggle.
- **Comments & Real-time Submission**: Expandable comments section and bottom comment form with emoji trigger and active blue `Post` button that instantly appends comments.

### 👤 Profile Page (`/profile`)
- **Profile Header**: 150px avatar with gradient ring, verified checkmark badge, "Edit profile" button, "View archive", and Settings gear.
- **Stats Row**: Live counts for **Posts**, **Followers** (clickable to view Followers Modal), and **Following**.
- **Formatted Bio**: Full name, category tag ("Software Engineer & Creator"), bio description with emojis, and external website link.
- **Story Highlights Carousel**: Circular reels for Travel, Fitness, Foodie, Nature, and Setup.
- **Tab Navigation**:
  - **Posts Grid**: 3-column square photo grid with dark hover overlay showing like and comment counts. Clicking opens the 2-column `PostDetailModal`.
  - **Saved Tab**: Grid of all posts bookmarked by the user.
  - **Tagged Tab**: Instagram empty state graphic for photos where the user is tagged.

### 🛠️ Interactive Modals & Drawers
- **Create Post Modal**: Click `+ Create` to upload from device, select from presets, or paste image URL, write caption, add location, and hashtags. Post immediately appears in the feed!
- **Search Drawer**: Slide-out panel from sidebar with real-time filtering of users, tags, and captions, with clear button.
- **Notifications Popover**: Click heart icon to view recent likes, comments, and new followers with "Follow" buttons.
- **Edit Profile Modal**: Full form to update Name, Username, Bio, Website, and Profile Picture URL with live preview.
- **Followers Modal**: View followers with instant search filter and "Remove" action.
- **Post Detail Modal**: 2-column Instagram desktop post modal with large media preview and scrollable comments.
- **Toast Notifications**: Floating snackbars for user feedback ("Post shared", "Comment posted", "Link copied", "Switched to Dark mode").

### ⚡ Resilient Data Layer
- **Seamless JSON-Server Integration**: Syncs with `http://localhost:3000` when running.
- **Offline / Standalone Fallback**: If json-server is not started, the application immediately falls back to rich embedded state so the UI **never** hangs or gets stuck on loading.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Application
Run the Vite development server:
```bash
npm run dev
```

### 3. (Optional) Start JSON-Server
To persist changes to the mock backend:
```bash
npm run server
```

### 4. Build for Production
```bash
npm run build
```
