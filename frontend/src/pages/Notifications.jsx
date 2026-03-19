import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { api } from '../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.getNotifications().then(r => setNotifications(r.data || [])).catch(() => {});
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'APPOINTMENT_REMINDER': return '📅';
      case 'QUEUE_CALLED': return '📢';
      case 'VACCINATION_REMINDER': return '💉';
      case 'BOOKING_SUCCESS': return '✅';
      case 'PAYMENT_SUCCESS': return '💳';
      case 'STAGE_UPDATE': return '🔄';
      default: return '🔔';
    }
  };

  const timeAgo = (dateStr) => {
    const now = new Date();
    const d = new Date(dateStr);
    const diff = Math.floor((now - d) / 60000);
    if (diff < 60) return `${diff} phút trước`;
    if (diff < 1440) return `${Math.floor(diff / 60)} giờ trước`;
    return `${Math.floor(diff / 1440)} ngày trước`;
  };

  const handleMarkRead = async (id) => {
    await api.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div>
      <Header title="Thông báo" subtitle={`${notifications.filter(n => !n.read).length} chưa đọc`} />
      <div className="page-content">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔔</div>
            <div className="empty-title">Không có thông báo</div>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              className={`notification-item ${!n.read ? 'unread' : ''}`}
              onClick={() => !n.read && handleMarkRead(n.id)}
            >
              <div className="notification-header">
                <span className="notification-icon">{getIcon(n.type)}</span>
                <span className="notification-title">{n.title}</span>
                <span className="notification-time">{timeAgo(n.createdAt)}</span>
              </div>
              <div className="notification-body">{n.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
