
import { useState, useEffect } from "react";

function AdminDashboard({ onClose, isSuperAdmin = false }) {
    const [activeTab, setActiveTab] = useState("overview");
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 600);
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalItems: 0,
        lostItems: 0,
        foundItems: 0
    });

    const [users, setUsers] = useState([]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [userSearch, setUserSearch] = useState("");
    const [userRoleFilter, setUserRoleFilter] = useState("All");
    const [itemSearch, setItemSearch] = useState("");
    const [itemTypeFilter, setItemTypeFilter] = useState("All");

    const API = "https://campusfind-backend-i7hu.onrender.com/api";

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("token")}`
    });

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const headers = getHeaders();

            const [statsResponse, usersResponse, itemsResponse] =
                await Promise.all([
                    fetch(`${API}/admin/stats`, { headers }),
                    fetch(`${API}/admin/users`, { headers }),
                    fetch(`${API}/items`)
                ]);

            if (!statsResponse.ok || !usersResponse.ok || !itemsResponse.ok) {
                throw new Error("Unable to load dashboard data. Please log in again.");
            }

            const statsData = await statsResponse.json();
            const usersData = await usersResponse.json();
            const itemsData = await itemsResponse.json();

            setStats(statsData);
            setUsers(usersData);
            setItems(itemsData);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const deleteItem = async (id) => {
        if (!window.confirm("Are you sure you want to delete this item?")) {
            return;
        }

        try {
            const response = await fetch(`${API}/admin/items/${id}`, {
                method: "DELETE",
                headers: getHeaders()
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete item.");
            }

            alert("Item deleted successfully!");
            await fetchDashboardData();

        } catch (err) {
            alert(err.message);
        }
    };

    const changeRole = async (userId, role) => {
        if (!window.confirm(`Change this user's role to ${role}?`)) {
            return;
        }

        try {
            const response = await fetch(`${API}/admin/users/${userId}/role`, {
                method: "PUT",
                headers: {
                    ...getHeaders(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ role })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update role.");
            }

            alert("User role updated successfully!");
            await fetchDashboardData();

        } catch (err) {
            alert(err.message);
        }
    };

    // Delete a student or regular admin account
    const deleteUser = async (userId, userName) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${userName}'s account? This action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `${API}/admin/users/${userId}`,
                {
                    method: "DELETE",
                    headers: getHeaders()
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete user.");
            }

            alert("User account deleted successfully!");

            await fetchDashboardData();

        } catch (err) {
            alert(err.message);
        }
    };

    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
            user.email?.toLowerCase().includes(userSearch.toLowerCase());

        const matchesRole =
            userRoleFilter === "All" || user.role === userRoleFilter;

        return matchesSearch && matchesRole;
    });

    const filteredItems = items.filter((item) => {
        const searchText = itemSearch.toLowerCase();

        const matchesSearch =
            item.itemName?.toLowerCase().includes(searchText) ||
            item.category?.toLowerCase().includes(searchText) ||
            item.location?.toLowerCase().includes(searchText);

        const matchesType =
            itemTypeFilter === "All" || item.itemType === itemTypeFilter;

        return matchesSearch && matchesType;
    });

    const styles = {

        app: {
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            background: "#f4f5fb",
            color: "#24304a",
            fontFamily: "Arial, sans-serif",
            overflow: "auto"
        },

        sidebar: {
            width: isMobile ? "100%" : "270px",
            minWidth: isMobile ? "0" : "230px",
            background: "#192957",
            color: "white",
            padding: isMobile ? "12px" : "25px 15px",
            display: "flex",
            flexDirection: isMobile ? "row" : "column",
            flexWrap: isMobile ? "wrap" : "nowrap",
            alignItems: isMobile ? "center" : "stretch",
            gap: isMobile ? "8px" : "0"
        },
        logo: {
            width: isMobile ? "100%" : "auto",
            fontSize: "25px",
            fontWeight: "bold",
            margin: isMobile ? "5px" : "15px 10px 55px"
        },

        menuLabel: {
            display: isMobile ? "none" : "block",
            color: "#aebde9",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "1px",
            margin: "0 12px 18px"
        },


        menuButton: (active) => ({
            width: isMobile ? "auto" : "100%",
            flex: isMobile ? "1 1 30%" : "none",
            padding: isMobile ? "12px 8px" : "16px",
            marginBottom: isMobile ? "0" : "8px",
            border: "none",
            borderRadius: "10px",
            background: active ? "#3459a7" : "transparent",
            color: "white",
            textAlign: "center",
            fontSize: isMobile ? "12px" : "15px",
            fontWeight: active ? "bold" : "normal",
            cursor: "pointer"
        }),


        backButton: {
            marginTop: isMobile ? "0" : "auto",
            width: isMobile ? "100%" : "auto",
            padding: "12px",
            border: "none",
            borderTop: isMobile ? "1px solid #405078" : "1px solid #405078",
            background: "transparent",
            color: "white",
            textAlign: "left",
            cursor: "pointer",
            fontSize: "14px"
        },

        main: {
            flex: 1,
            minWidth: 0,
            padding: isMobile ? "18px 12px" : "35px",
            overflowY: "auto",
            overflowX: "hidden"
        },
        topBar: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "15px",
            marginBottom: "35px"
        },
        heading: {
            margin: 0,
            fontSize: "30px",
            color: "#192957"
        },
        subtitle: {
            color: "#788398",
            marginTop: "8px"
        },
        backWebsite: {
            display: isMobile ? "none" : "inline-block",
            background: "white",
            color: "#3459a7",
            border: "1px solid #dce1ec",
            borderRadius: "9px",
            padding: "13px 20px",
            cursor: "pointer",
            fontWeight: "bold"
        },
        card: {
            background: "white",
            borderRadius: "15px",
            padding: "22px",
            boxShadow: "0 3px 15px rgba(0,0,0,0.04)"
        },
        sectionTitle: {
            color: "#192957",
            fontSize: "21px",
            marginBottom: "18px"
        },
        table: {
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "650px"
        },
        th: {
            padding: "16px",
            textAlign: "left",
            background: "#f7f8fc",
            color: "#68758b",
            fontSize: "13px"
        },
        td: {
            padding: "17px 16px",
            borderBottom: "1px solid #edf0f5",
            fontSize: "14px"
        },
        searchInput: {
            flex: 1,
            minWidth: 0,
            padding: "13px 15px",
            border: "1px solid #dce1eb",
            borderRadius: "9px",
            fontSize: "14px"
        },
        select: {
            padding: "13px",
            border: "1px solid #dce1eb",
            borderRadius: "9px",
            background: "white"
        },
        actionButton: {
            border: "none",
            borderRadius: "7px",
            padding: "9px 14px",
            background: "#e8efff",
            color: "#2452a0",
            fontWeight: "bold",
            cursor: "pointer"
        }
    };

    const renderTable = (columns, rows) => (
        <div style={{ ...styles.card, overflowX: "auto" }}>
            <table style={styles.table}>
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column} style={styles.th}>{column}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>{rows}</tbody>
            </table>
        </div>
    );

    if (loading) {
        return (
            <div style={{
                position: "fixed",
                inset: 0,
                zIndex: 1000,
                background: "#f4f5fb",
                display: "grid",
                placeItems: "center",
                fontSize: "20px"
            }}>
                Loading Admin Dashboard...
            </div>
        );
    }

    return (
        <div style={styles.app}>
            <aside style={styles.sidebar}>
                <div style={styles.logo}>
                    Campus<span style={{ color: "#5b9aff" }}>Find</span>
                </div>

                <p style={styles.menuLabel}>MAIN MENU</p>

                <button
                    style={styles.menuButton(activeTab === "overview")}
                    onClick={() => setActiveTab("overview")}
                >
                    📊 &nbsp; Overview
                </button>

                <button
                    style={styles.menuButton(activeTab === "users")}
                    onClick={() => setActiveTab("users")}
                >
                    👥 &nbsp; Users
                </button>

                <button
                    style={styles.menuButton(activeTab === "items")}
                    onClick={() => setActiveTab("items")}
                >
                    📦 &nbsp; Reported Items
                </button>

                <button style={styles.backButton} onClick={onClose}>
                    ↩ &nbsp; Back to Website
                </button>
            </aside>

            <main style={styles.main}>
                <div style={styles.topBar}>
                    <div>
                        <h1 style={styles.heading}>
                            {activeTab === "overview"
                                ? "Dashboard Overview"
                                : activeTab === "users"
                                    ? "User Management"
                                    : "Reported Items"}
                        </h1>
                        <p style={styles.subtitle}>
                            Welcome to CampusFind Administration Panel.
                        </p>
                    </div>

                    <button style={styles.backWebsite} onClick={onClose}>
                        ← Back to Website
                    </button>
                </div>

                {error && (
                    <div style={{ color: "#dc2626", marginBottom: "20px" }}>
                        {error}
                        <button
                            onClick={fetchDashboardData}
                            style={{ marginLeft: "12px" }}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {activeTab === "overview" && (
                    <>
                        <h2 style={styles.sectionTitle}>Platform Statistics</h2>

                        <div style={{
                            display: "grid",
                            gridTemplateColumns: isMobile
                                ? "repeat(2, minmax(0, 1fr))"
                                : "repeat(auto-fit, minmax(190px, 1fr))",
                            gap: "20px",
                            marginBottom: "35px"
                        }}>
                            {[
                                ["👥", "Total Users", stats.totalUsers],
                                ["📦", "Total Items", stats.totalItems],
                                ["🔍", "Lost Items", stats.lostItems],
                                ["✅", "Found Items", stats.foundItems]
                            ].map(([icon, label, value]) => (
                                <div key={label} style={styles.card}>
                                    <div style={{ fontSize: "24px" }}>{icon}</div>
                                    <p style={{ color: "#788398" }}>{label}</p>
                                    <h1 style={{
                                        color: "#192957",
                                        fontSize: "32px",
                                        margin: 0
                                    }}>
                                        {value}
                                    </h1>
                                </div>
                            ))}
                        </div>

                        <h2 style={styles.sectionTitle}>Recent Registered Users</h2>

                        {renderTable(
                            isSuperAdmin
                                ? ["NAME", "EMAIL", "ROLE", "ACTION"]
                                : ["NAME", "EMAIL", "ROLE"],

                            filteredUsers.map((user) => (
                                <tr key={user._id}>
                                    <td style={styles.td}>{user.name}</td>
                                    <td style={styles.td}>{user.email}</td>
                                    <td style={styles.td}>{user.role}</td>

                                    {isSuperAdmin && (
                                        <td style={styles.td}>
                                            {user.isSuperAdmin ? (
                                                <span style={{
                                                    color: "#15803d",
                                                    fontWeight: "bold"
                                                }}>
                                                    Super Admin
                                                </span>
                                            ) : (
                                                <button
                                                    style={styles.actionButton}
                                                    onClick={() => changeRole(
                                                        user._id,
                                                        user.role === "admin" ? "student" : "admin"
                                                    )}
                                                >
                                                    Make {user.role === "admin" ? "Student" : "Admin"}
                                                </button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}

                        <h2 style={{ ...styles.sectionTitle, marginTop: "35px" }}>
                            Recent Reported Items
                        </h2>

                        {renderTable(
                            ["ITEM", "CATEGORY", "TYPE", "LOCATION"],
                            items.slice(0, 5).map((item) => (
                                <tr key={item._id}>
                                    <td style={styles.td}>{item.itemName}</td>
                                    <td style={styles.td}>{item.category}</td>
                                    <td style={styles.td}>{item.itemType}</td>
                                    <td style={styles.td}>{item.location}</td>
                                </tr>
                            ))
                        )}
                    </>
                )}

                {activeTab === "users" && (
                    <>
                        <h2 style={styles.sectionTitle}>
                            Registered Users ({filteredUsers.length})
                        </h2>

                        <div style={{ ...styles.card, marginBottom: "20px" }}>
                            <div style={{
                                display: "flex",
                                gap: "12px",
                                flexWrap: "wrap"
                            }}>
                                <input
                                    style={styles.searchInput}
                                    placeholder="Search by name or email..."
                                    value={userSearch}
                                    onChange={(e) => setUserSearch(e.target.value)}
                                />

                                <select
                                    style={styles.select}
                                    value={userRoleFilter}
                                    onChange={(e) => setUserRoleFilter(e.target.value)}
                                >
                                    <option value="All">All Roles</option>
                                    <option value="student">Students</option>
                                    <option value="admin">Admins</option>
                                </select>
                            </div>
                        </div>

                        {renderTable(
                            isSuperAdmin
                                ? ["NAME", "EMAIL", "ROLE", "ACTION"]
                                : ["NAME", "EMAIL", "ROLE"],

                            filteredUsers.map((user) => (
                                <tr key={user._id}>
                                    <td style={styles.td}>{user.name}</td>
                                    <td style={styles.td}>{user.email}</td>
                                    <td style={styles.td}>
                                        {user.isSuperAdmin ? "Super Admin" : user.role}
                                    </td>

                                    {isSuperAdmin && (
                                        <td style={styles.td}>
                                            {user.isSuperAdmin ? (
                                                <span style={{
                                                    color: "#15803d",
                                                    fontWeight: "bold"
                                                }}>
                                                    Protected Account
                                                </span>
                                            ) : (
                                                <div style={{
                                                    display: "flex",
                                                    gap: "8px",
                                                    flexWrap: "wrap"
                                                }}>
                                                    <button
                                                        style={styles.actionButton}
                                                        onClick={() => changeRole(
                                                            user._id,
                                                            user.role === "admin" ? "student" : "admin"
                                                        )}
                                                    >
                                                        Make {user.role === "admin" ? "Student" : "Admin"}
                                                    </button>

                                                    <button
                                                        onClick={() => deleteUser(user._id, user.name)}
                                                        style={{
                                                            ...styles.actionButton,
                                                            background: "#ffe1e1",
                                                            color: "#b91c1c"
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}

                    </>
                )}

                {activeTab === "items" && (
                    <>
                        <h2 style={styles.sectionTitle}>
                            Manage Reported Items ({filteredItems.length})
                        </h2>

                        <div style={{ ...styles.card, marginBottom: "20px" }}>
                            <div style={{
                                display: "flex",
                                gap: "12px",
                                flexWrap: "wrap"
                            }}>
                                <input
                                    style={styles.searchInput}
                                    placeholder="Search item, category or location..."
                                    value={itemSearch}
                                    onChange={(e) => setItemSearch(e.target.value)}
                                />

                                <select
                                    style={styles.select}
                                    value={itemTypeFilter}
                                    onChange={(e) => setItemTypeFilter(e.target.value)}
                                >
                                    <option value="All">All Types</option>
                                    <option value="Lost">Lost</option>
                                    <option value="Found">Found</option>
                                </select>
                            </div>
                        </div>

                        {renderTable(
                            ["ITEM NAME", "CATEGORY", "TYPE", "LOCATION", "ACTION"],
                            filteredItems.map((item) => (
                                <tr key={item._id}>
                                    <td style={styles.td}>{item.itemName}</td>
                                    <td style={styles.td}>{item.category}</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            background: item.itemType === "Lost" ? "#ffe3e3" : "#dcfce7",
                                            color: item.itemType === "Lost" ? "#b91c1c" : "#15803d",
                                            padding: "6px 12px",
                                            borderRadius: "20px",
                                            fontWeight: "bold"
                                        }}>
                                            {item.itemType}
                                        </span>
                                    </td>
                                    <td style={styles.td}>{item.location}</td>
                                    <td style={styles.td}>
                                        <button
                                            onClick={() => deleteItem(item._id)}
                                            style={{
                                                ...styles.actionButton,
                                                background: "#ffe1e1",
                                                color: "#b91c1c"
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default AdminDashboard;
