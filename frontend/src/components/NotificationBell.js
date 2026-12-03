import React, { useState, useEffect, useContext } from 'react';
import api, { socket } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function NotificationBell() {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    if (!user) return;
    const { data } = await api.get('/notifications');
    setNotifications(data);
  };

  useEffect(() => {
    fetchNotifications();
    socket.on('new_notification', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    });
    return () => socket.off('new_notification');
  }, [user]);

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="dropdown me-3">
      <button
        className="btn btn-outline-light position-relative btn-sm"
        data-bs-toggle="dropdown"
        onClick={markAllRead}
      >
        Thông báo
        {unreadCount > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unreadCount}
          </span>
        )}
      </button>
      <ul className="dropdown-menu dropdown-menu-end p-2" style={{ width: '320px', maxHeight: '350px', overflowY: 'auto' }}>
        <li className="fw-bold border-bottom pb-1 mb-2">Thông báo hệ thống</li>
        {notifications.length === 0 ? (
          <li className="text-muted small">Chưa có thông báo nào</li>
        ) : (
          notifications.map((n) => (
            <li key={n._id} className="border-bottom py-2 small">
              <div className="fw-semibold text-primary">{n.title}</div>
              <div>{n.message}</div>
              <div className="text-muted" style={{ fontSize: '11px' }}>
                {new Date(n.createdAt).toLocaleString('vi-VN')}
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
