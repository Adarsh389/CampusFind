import { useState, useEffect } from "react";

function NotificationBell({ currentUser }) {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const API_URL = "https://campusfind-backend-i7hu.onrender.com/api/notifications";

    useEffect(() => {
        if (!currentUser) return;

        const fetchNotifications = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch notifications");
                }

                setNotifications(data);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        setLoading(true);
        fetchNotifications();

        const interval = setInterval(fetchNotifications, 30000);

        return () => clearInterval(interval);

    }, [currentUser]);

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    const handleMarkAsRead = async (id) => {
        try {
            const response = await fetch(`${API_URL}/${id}/read`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update notification");
            }

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

        } catch (error) {
            setError(error.message);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const response = await fetch(`${API_URL}/read-all`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update notifications");
            }

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

        } catch (error) {
            setError(error.message);
        }
    };

    const handleDelete = async (id) => {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not delete notification");
            }

            setNotifications((previous) =>
                previous.filter((notification) => notification._id !== id)
            );

        } catch (error) {
            setError(error.message);
        }
    };

    if (!currentUser) return null;

    return (
        <div className="notification-wrapper">

            <button
                type="button"
                className="notification-bell-btn"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Notifications"
            >
                🔔

                {unreadCount > 0 && (
                    <span className="notification-count">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="notification-dropdown">

                    <div className="notification-header">
                        <h3>Notifications</h3>

                        {unreadCount > 0 && (
                            <button onClick={handleMarkAllRead}>
                                Mark all as read
                            </button>
                        )}
                    </div>

                    {error && (
                        <p className="notification-error">{error}</p>
                    )}

                    {loading ? (
                        <p className="notification-empty">Loading...</p>
                    ) : notifications.length === 0 ? (
                        <p className="notification-empty">
                            No notifications yet.
                        </p>
                    ) : (
                        <div className="notification-list">

                            {notifications.map((notification) => (
                                <div
                                    key={notification._id}
                                    className={`notification-item ${notification.isRead ? "read" : "unread"}`}
                                >
                                    <div
                                        className="notification-content"
                                        onClick={() => {
                                            if (!notification.isRead) {
                                                handleMarkAsRead(notification._id);
                                            }
                                        }}
                                    >
                                        <h4>{notification.title}</h4>

                                        <p>{notification.message}</p>

                                        <small>
                                            {new Date(
                                                notification.createdAt
                                            ).toLocaleString("en-IN")}
                                        </small>
                                    </div>

                                    <button
                                        type="button"
                                        className="notification-delete-btn"
                                        onClick={() => handleDelete(notification._id)}
                                        title="Delete notification"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}

                        </div>
                    )}

                </div>
            )}

        </div>
    );
}

export default NotificationBell;