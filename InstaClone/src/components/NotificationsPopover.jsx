import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CloseIcon, NotificationsIcon } from './Icons';
import { notificationService } from '../services/api';

const formatNotificationTime = (createdAt) => {
  if (!createdAt) return 'Recent';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Recent';
  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;
  return `${Math.floor(diffDays / 7)}w`;
};

export const NotificationsPopover = () => {
  const navigate = useNavigate();
  const { isNotificationsOpen, setIsNotificationsOpen, following, toggleFollow, profile } = useApp();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isNotificationsOpen) return;

    let isMounted = true;
    const loadNotifications = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await notificationService.getNotifications();
        if (!isMounted) return;
        if (Array.isArray(res?.data)) {
          const mapped = res.data.map((n) => ({
            id: n.id,
            actorId: n.actor?.id,
            user: n.actor?.username || 'someone',
            avatar: n.actor?.profilePic || null,
            action:
              n.message ||
              (n.type === 'LIKE'
                ? 'liked your photo.'
                : n.type === 'COMMENT'
                  ? 'commented on your photo.'
                  : 'started following you.'),
            time: formatNotificationTime(n.createdAt),
            postImg: n.targetImage || null,
            type: (n.type || 'like').toLowerCase(),
          }));
          setNotifications(mapped);
        } else {
          setNotifications([]);
        }
      } catch {
        if (!isMounted) return;
        setNotifications([]);
        setError('Unable to load notifications right now.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadNotifications();

    return () => {
      isMounted = false;
    };
  }, [isNotificationsOpen]);

  if (!isNotificationsOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 150,
        display: 'flex'
      }}
      onClick={() => setIsNotificationsOpen(false)}
    >
      <div
        style={{
          width: '397px',
          height: '100vh',
          backgroundColor: 'var(--bg-primary)',
          borderRight: '1px solid var(--border-color)',
          borderTopRightRadius: '16px',
          borderBottomRightRadius: '16px',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--popover-shadow)',
          marginLeft: 'var(--sidebar-width)',
          animation: 'fadeIn 0.2s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h4 style={{ margin: 0, fontWeight: 700, fontSize: '24px' }}>Notifications</h4>
          <button onClick={() => setIsNotificationsOpen(false)} style={{ color: 'var(--text-muted)' }}>
            <CloseIcon size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
              Loading notifications...
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
              {error}
            </div>
          ) : notifications.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '56px 20px',
                color: 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <NotificationsIcon size={36} color="var(--text-muted)" />
              <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>
                No notifications yet
              </div>
              <p style={{ margin: 0, fontSize: '13px', maxWidth: '250px' }}>
                When someone likes, comments, or follows you, it will appear here.
              </p>
            </div>
          ) : (
            <>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '14px', color: 'var(--text-primary)' }}>
                Recent Activity
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {notifications.map((notif) => {
                  const isFollowingActor = (following || []).some(
                    (u) =>
                      (notif.actorId != null && String(u.id) === String(notif.actorId)) ||
                      u.username === notif.user
                  );
                  const canFollow =
                    notif.type === 'follow' &&
                    notif.actorId != null &&
                    notif.user !== profile?.username;

                  return (
                    <div
                      key={notif.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px'
                      }}
                    >
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1 }}
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          if (notif.user && notif.user !== 'someone') {
                            navigate(`/profile/${notif.user}`);
                          }
                        }}
                      >
                        {notif.avatar ? (
                          <img
                            src={notif.avatar}
                            alt={notif.user}
                            style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '50%',
                              backgroundColor: 'var(--bg-elevated)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--text-muted)',
                              flexShrink: 0,
                            }}
                          >
                            <i className="bi bi-person-fill" style={{ fontSize: '18px' }}></i>
                          </div>
                        )}
                        <div style={{ fontSize: '13.5px', lineHeight: 1.4 }}>
                          <span style={{ fontWeight: 600 }}>{notif.user} </span>
                          <span style={{ color: 'var(--text-primary)' }}>{notif.action} </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{notif.time}</span>
                        </div>
                      </div>

                      {notif.postImg ? (
                        <img
                          src={notif.postImg}
                          alt="target"
                          style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                        />
                      ) : canFollow ? (
                        <button
                          className={isFollowingActor ? 'btn-secondary-ig' : 'btn-primary-blue'}
                          style={{ padding: '6px 14px', fontSize: '12.5px', flexShrink: 0 }}
                          onClick={() => toggleFollow(notif.actorId, notif.user, isFollowingActor)}
                        >
                          {isFollowingActor ? 'Following' : 'Follow'}
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPopover;
