import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationAPI } from '../services/api';
import {
  Bell,
  CheckCheck,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

export const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationAPI.getNotifications();
      setNotifications(res.data.results || res.data || []);
    } catch (e) {
      console.error('Failed to load notifications:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (e) {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (e) {
      // ignore
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'match_found':
        return <Sparkles size={20} color="var(--secondary)" />;
      case 'claim_approved':
        return <ShieldCheck size={20} color="var(--success)" />;
      case 'claim_rejected':
        return <AlertCircle size={20} color="var(--danger)" />;
      default:
        return <Bell size={20} color="var(--text-muted)" />;
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '800px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Notifications</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Real-time alerts for AI matches, claim verifications, and recovery updates.
          </p>
        </div>

        {notifications.some((n) => !n.is_read) && (
          <button onClick={handleMarkAllRead} className="btn btn-outline btn-sm">
            <CheckCheck size={16} /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="card card-padded">
          {[1, 2, 3].map((n) => (
            <div key={n} style={{ marginBottom: '1.5rem' }}>
              <div className="skeleton" style={{ width: '60%', height: '20px', marginBottom: '0.4rem' }} />
              <div className="skeleton" style={{ width: '40%', height: '14px' }} />
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
          <Bell size={48} color="var(--text-light)" style={{ marginBottom: '1rem' }} />
          <h3>No Notifications Yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            You'll receive notifications when the AI finds potential matches or when your claims are processed.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                padding: '1.25rem',
                borderLeft: !n.is_read ? '4px solid var(--secondary)' : '1px solid var(--border)',
                background: !n.is_read ? 'var(--primary-light)' : 'var(--bg-surface)',
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
              }}
            >
              <div style={{
                background: 'var(--bg-surface)',
                padding: '0.6rem',
                borderRadius: '50%',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--border)',
              }}>
                {getIcon(n.type)}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: !n.is_read ? '700' : '600' }}>
                    {n.title}
                  </h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '0.75rem' }}>
                  {n.message}
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  {n.link && (
                    <Link
                      to={n.link}
                      onClick={() => handleMarkAsRead(n.id)}
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                    >
                      <span>View Details</span>
                      <ExternalLink size={12} />
                    </Link>
                  )}
                  {!n.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--secondary)',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
