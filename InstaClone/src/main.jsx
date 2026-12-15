/* eslint-disable react-refresh/only-export-components */
import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute.jsx';
import { AppProvider } from './context/AppContext';
import ErrorBoundary from './components/common/ErrorBoundary';

const App = lazy(() => import('./App.jsx'));
const ViewStory = lazy(() => import('./ViewStory.jsx'));
const Profile = lazy(() => import('./Profile.jsx'));
const Explore = lazy(() => import('./Explore.jsx'));
const AuthPage = lazy(() => import('./components/AuthPage.jsx'));
const OAuth2RedirectHandler = lazy(() => import('./components/OAuth2RedirectHandler.jsx'));
const ThreeBackground = lazy(() => import('./components/ThreeBackground'));

const routeFallback = (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
    }}
  >
    <div
      className="spinner-border text-primary"
      role="status"
      style={{ width: '36px', height: '36px' }}
    >
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

const withSuspense = (element) => (
  <Suspense fallback={routeFallback}>{element}</Suspense>
);

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        {withSuspense(<App />)}
      </ProtectedRoute>
    )
  },
  {
    path: '/login',
    element: (
      <PublicRoute>
        {withSuspense(<AuthPage initialMode="login" />)}
      </PublicRoute>
    )
  },
  {
    path: '/register',
    element: (
      <PublicRoute>
        {withSuspense(<AuthPage initialMode="register" />)}
      </PublicRoute>
    )
  },
  {
    path: '/oauth2/redirect',
    element: withSuspense(<OAuth2RedirectHandler />)
  },
  {
    path: '/story/:id/:tot',
    element: (
      <ProtectedRoute>
        {withSuspense(<ViewStory />)}
      </ProtectedRoute>
    )
  },
  {
    path: '/story/:id',
    element: (
      <ProtectedRoute>
        {withSuspense(<ViewStory />)}
      </ProtectedRoute>
    )
  },
  {
    path: '/explore',
    element: (
      <ProtectedRoute>
        {withSuspense(<Explore />)}
      </ProtectedRoute>
    )
  },
  {
    path: '/profile',
    element: (
      <ProtectedRoute>
        {withSuspense(<Profile />)}
      </ProtectedRoute>
    )
  },
  {
    path: '/profile/:username',
    element: (
      <ProtectedRoute>
        {withSuspense(<Profile />)}
      </ProtectedRoute>
    )
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <AppProvider>
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
        <RouterProvider router={router} />
      </AppProvider>
    </ErrorBoundary>
  </StrictMode>
);
