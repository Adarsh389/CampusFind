
import React, { useEffect, useState } from "react";

function UserProfile({ currentUser, onClose }) {
    const [profile, setProfile] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);
    const [receiveFoundItemEmails, setReceiveFoundItemEmails] = useState(false);
    const [savingEmailPreference, setSavingEmailPreference] = useState(false);
    const [emailPreferenceMessage, setEmailPreferenceMessage] = useState("");

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 600);
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);


    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    "https://campusfind-backend-i7hu.onrender.com/api/auth/profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load profile");
                }

                setProfile(data.user);
                setItems(data.items || []);

                setReceiveFoundItemEmails(
                    Boolean(data.user.receiveFoundItemEmails)
                );
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleEmailPreferenceChange = async (event) => {
        const newValue = event.target.checked;

        setSavingEmailPreference(true);
        setEmailPreferenceMessage("");

        try {
            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/auth/email-preferences",
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        receiveFoundItemEmails: newValue
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update email preference."
                );
            }

            setReceiveFoundItemEmails(data.receiveFoundItemEmails);

            setProfile((previous) => ({
                ...previous,
                receiveFoundItemEmails: data.receiveFoundItemEmails
            }));

            setEmailPreferenceMessage(
                newValue
                    ? "Email alerts enabled successfully!"
                    : "Email alerts disabled successfully!"
            );

        } catch (error) {
            setEmailPreferenceMessage(error.message);

        } finally {
            setSavingEmailPreference(false);
        }
    };

    const styles = {
        overlay: {
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            zIndex: 2000,
            overflowY: "auto",
            padding: "30px 15px"
        },
        container: {
            width: "100%",
            maxWidth: "950px",
            boxSizing: "border-box",
            margin: "20px auto",
            background: "#ffffff",
            borderRadius: "18px",
            padding: "30px",
            color: "#1e293b"
        },
        header: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "25px"
        },
        heading: {
            margin: 0,
            fontSize: "28px"
        },
        subtitle: {
            color: "#64748b",
            marginTop: "6px"
        },
        closeButton: {
            border: "none",
            background: "#f1f5f9",
            borderRadius: "8px",
            padding: "10px 14px",
            cursor: "pointer",
            fontSize: "18px"
        },
        profileCard: {
            display: "flex",
            alignItems: "center",
            gap: isMobile ? "14px" : "20px",
            padding: isMobile ? "18px 14px" : "25px",
            background: "#f8fafc",
            borderRadius: "14px",
            marginBottom: "30px"
        },
        avatar: {
            width: "75px",
            height: "75px",
            minWidth: "75px",
            minHeight: "75px",
            flex: "0 0 75px",
            borderRadius: "50%",
            background: "#2563eb",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "32px",
            fontWeight: "bold"
        },
        name: {
            margin: "0 0 6px"
        },
        email: {
            color: "#64748b",
            margin: "0 0 8px"
        },
        role: {
            background: "#dbeafe",
            color: "#1d4ed8",
            padding: "5px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            textTransform: "capitalize"
        },
        sectionTitle: {
            marginBottom: "18px"
        },
        stats: {
            display: "grid",
            gridTemplateColumns: isMobile
                ? "repeat(2, minmax(0, 1fr))"
                : "repeat(3, minmax(0, 1fr))",
            gap: "12px",
            marginBottom: "30px"
        },
        statCard: {
            background: "#eff6ff",
            padding: "18px",
            borderRadius: "12px",
            textAlign: "center"
        },
        itemGrid: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "18px"
        },
        itemCard: {
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            overflow: "hidden",
            background: "#ffffff",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.06)",
            transition: "transform 0.2s ease"
        },
        itemImage: {
            width: "100%",
            height: "170px",
            objectFit: "cover"
        },

        itemImagePlaceholder: {
            width: "100%",
            height: "170px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f0f5ff",
            fontSize: "70px",
            boxSizing: "border-box"
        },

        itemContent: {
            padding: "18px"
        },
        badge: {
            display: "inline-block",
            padding: "5px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "bold",
            marginBottom: "10px"
        },
        empty: {
            textAlign: "center",
            padding: "35px",
            color: "#64748b",
            background: "#f8fafc",
            borderRadius: "12px"
        },
        message: {
            position: "fixed",
            inset: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "white",
            zIndex: 3000
        }
    };

    if (loading) {
        return <div style={styles.message}>Loading profile...</div>;
    }

    if (error) {
        return <div style={styles.message}>Error: {error}</div>;
    }

    return (
        <div style={styles.overlay}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <div>
                        <h2 style={styles.heading}>My Profile</h2>
                        <p style={styles.subtitle}>
                            Manage your CampusFind account
                        </p>
                    </div>

                    <button style={styles.closeButton} onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div style={styles.profileCard}>
                    <div style={styles.avatar}>
                        {profile?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h3 style={styles.name}>{profile?.name}</h3>
                        <p style={styles.email}>{profile?.email}</p>
                        <p style={styles.email}>
                            Member since: {profile?.createdAt
                                ? new Date(profile.createdAt).toLocaleDateString("en-IN")
                                : "Date unavailable"}
                        </p>
                        <span style={styles.role}>
                            {profile?.role || "Student"}
                        </span>
                    </div>
                </div>

                {profile?.role === "student" && (
                    <div style={{
                        padding: "20px",
                        marginBottom: "28px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px"
                    }}>
                        <h3 style={{ marginTop: 0, marginBottom: "8px" }}>
                            Email Notification Preferences
                        </h3>

                        <p style={{ color: "#64748b", fontSize: "14px" }}>
                            Receive email alerts whenever someone reports a new Found Item.
                        </p>

                        <label style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            cursor: savingEmailPreference ? "not-allowed" : "pointer"
                        }}>
                            <input
                                type="checkbox"
                                checked={receiveFoundItemEmails}
                                onChange={handleEmailPreferenceChange}
                                disabled={savingEmailPreference}
                                style={{
                                    width: "19px",
                                    height: "19px",
                                    cursor: "pointer"
                                }}
                            />

                            <strong>
                                {receiveFoundItemEmails
                                    ? "Email Alerts Enabled"
                                    : "Email Alerts Disabled"}
                            </strong>
                        </label>

                        {savingEmailPreference && (
                            <p style={{ color: "#2563eb", fontSize: "13px" }}>
                                Saving preference...
                            </p>
                        )}

                        {emailPreferenceMessage && (
                            <p style={{
                                color: emailPreferenceMessage.includes("successfully")
                                    ? "#15803d"
                                    : "#dc2626",
                                fontSize: "13px",
                                marginBottom: 0
                            }}>
                                {emailPreferenceMessage}
                            </p>
                        )}
                    </div>
                )}

                <h3 style={styles.sectionTitle}>My Reported Items</h3>

                <div style={styles.stats}>
                    <div style={styles.statCard}>
                        <h2>{items.length}</h2>
                        <p>Total Items</p>
                    </div>

                    <div style={styles.statCard}>
                        <h2>
                            {items.filter(item => item.itemType === "Lost").length}
                        </h2>
                        <p>Lost Items</p>
                    </div>

                    <div style={{
                        ...styles.statCard,
                        gridColumn: isMobile ? "1 / -1" : "auto"
                    }}>
                        <h2>
                            {items.filter(item => item.itemType === "Found").length}
                        </h2>
                        <p>Found Items</p>
                    </div>
                </div>

                {items.length === 0 ? (
                    <p style={styles.empty}>
                        You haven't reported any items yet.
                    </p>
                ) : (
                    <div style={styles.itemGrid}>
                        {items.map(item => (
                            <div key={item._id} style={styles.itemCard}>

                                {item.image ? (
                                    <img
                                        src={item.image}
                                        alt={item.itemName}
                                        style={styles.itemImage}
                                    />
                                ) : (
                                    <div style={styles.itemImagePlaceholder}>
                                        📦
                                    </div>
                                )}


                                <div style={styles.itemContent}>
                                    <h3 style={{ marginBottom: "8px", fontSize: "20px" }}>
                                        {item.itemName}
                                    </h3>

                                    <span style={{
                                        ...styles.badge,
                                        background: item.itemType === "Lost"
                                            ? "#fee2e2"
                                            : "#dcfce7",
                                        color: item.itemType === "Lost"
                                            ? "#b91c1c"
                                            : "#15803d"
                                    }}>
                                        {item.itemType}
                                    </span>

                                    <p>{item.description}</p>
                                    <p>Category: {item.category}</p>
                                    <p>Location: {item.location}</p>
                                    <p>
                                        Date: {new Date(item.date).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}



export default UserProfile;
