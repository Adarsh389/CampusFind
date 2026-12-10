
import { useState, useEffect } from "react";

function AdminDashboard({ onClose }) {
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

    const token = localStorage.getItem("token");
    const API = "https://campusfind-backend-i7hu.onrender.com/api";

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [statsResponse, usersResponse, itemsResponse] =
                await Promise.all([
                    fetch(`${API}/admin/stats`, { headers }),
                    fetch(`${API}/admin/users`, { headers }),
                    fetch(`${API}/items`)
                ]);

            if (!statsResponse.ok || !usersResponse.ok || !itemsResponse.ok) {
                throw new Error("Unable to load dashboard data.");
            }

            const statsData = await statsResponse.json();
            const usersData = await usersResponse.json();
            const itemsData = await itemsResponse.json();

            setStats(statsData);
            setUsers(usersData);
            setItems(itemsData);

        } catch (error) {
            setError(error.message);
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
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete item.");
            }

            alert("Item deleted successfully!");
            fetchDashboardData();

        } catch (error) {
            alert(error.message);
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
                    ...headers,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ role })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update role.");
            }

            alert("User role updated successfully!");
            fetchDashboardData();

        } catch (error) {
            alert(error.message);
        }
    };

    const cardStyle = {
        background: "#ffffff",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)"
    };

    if (loading) {
        return <div style={{ padding: "30px" }}>Loading Admin Dashboard...</div>;
    }

    return (
        <div style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "#f4f6fb",
            overflowY: "auto",
            padding: "25px"
        }}>
            <div style={{ maxWidth: "1200px", margin: "auto" }}>

                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "25px"
                }}>
                    <div>
                        <h1 style={{ color: "#172554", margin: 0 }}>
                            Admin Dashboard
                        </h1>
                        <p>Manage CampusFind users and reports.</p>
                    </div>

                    <button onClick={onClose}>
                        Back to Website
                    </button>
                </div>

                {error && (
                    <p style={{ color: "red" }}>{error}</p>
                )}

                <h2>Dashboard Statistics</h2>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: "15px",
                    marginBottom: "30px"
                }}>
                    {[
                        ["Total Users", stats.totalUsers],
                        ["Total Items", stats.totalItems],
                        ["Lost Items", stats.lostItems],
                        ["Found Items", stats.foundItems]
                    ].map(([label, value]) => (
                        <div key={label} style={cardStyle}>
                            <h3>{label}</h3>
                            <h1 style={{ color: "#2563eb" }}>{value}</h1>
                        </div>
                    ))}
                </div>

                <h2>Registered Users</h2>

                <div style={{ ...cardStyle, overflowX: "auto", marginBottom: "30px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                <th align="left">Name</th>
                                <th align="left">Email</th>
                                <th align="left">Role</th>
                                <th align="left">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map(user => (
                                <tr key={user._id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role}</td>
                                    <td>
                                        <button
                                            onClick={() =>
                                                changeRole(
                                                    user._id,
                                                    user.role === "admin" ? "student" : "admin"
                                                )
                                            }
                                        >
                                            Make {user.role === "admin" ? "Student" : "Admin"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {users.length === 0 && <p>No users found.</p>}
                </div>

                <h2>Manage Reported Items</h2>

                <div style={{ ...cardStyle, overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                <th align="left">Item Name</th>
                                <th align="left">Category</th>
                                <th align="left">Type</th>
                                <th align="left">Location</th>
                                <th align="left">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {items.map(item => (
                                <tr key={item._id}>
                                    <td>{item.itemName}</td>
                                    <td>{item.category}</td>
                                    <td>{item.itemType}</td>
                                    <td>{item.location}</td>
                                    <td>
                                        <button
                                            onClick={() => deleteItem(item._id)}
                                            style={{
                                                background: "#dc2626",
                                                color: "white",
                                                border: "none",
                                                padding: "7px 12px",
                                                borderRadius: "5px",
                                                cursor: "pointer"
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {items.length === 0 && <p>No reported items found.</p>}
                </div>

            </div>
        </div>
    );
}

export default AdminDashboard;
