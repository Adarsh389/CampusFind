import { useState } from "react";
function ItemDetails({ item, currentUser, onClose, onDelete, onItemUpdated }) {
    const [deleting, setDeleting] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const isOwner =
        item?.postedById?.toString() ===
        (currentUser?._id || currentUser?.id)?.toString();

    const canUpdateStatus =
        currentUser && (isOwner || currentUser.role === "admin");

    const handleDelete = async () => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmDelete) return;

        try {
            setDeleting(true);

            const response = await fetch(
                `https://campusfind-backend-i7hu.onrender.com/api/items/${item._id}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete item");
            }

            alert("Item deleted successfully!");
            onDelete(item._id);
            onClose();

        } catch (error) {
            alert(error.message);
        } finally {
            setDeleting(false);
        }
    };


    const handleStatusChange = async (newStatus) => {
        try {
            setUpdatingStatus(true);

            const response = await fetch(
                `https://campusfind-backend-i7hu.onrender.com/api/items/${item._id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update status");
            }

            onItemUpdated(data.item);
            alert("Item status updated successfully!");

        } catch (error) {
            alert(error.message);
        } finally {
            setUpdatingStatus(false);
        }
    };


    if (!item) return null;

    return (
        <div className="report-overlay">
            <div className="report-form item-details-modal">

                <button className="close-btn" onClick={onClose}>
                    ✕
                </button>


                <h2>Item Details</h2>

                <div className="detail-image-wrapper">
                    {item.image ? (
                        <img
                            src={item.image}
                            alt={item.itemName}
                            className="detail-item-image"
                        />
                    ) : (
                        <div className="detail-image-placeholder">📦</div>
                    )}

                    <span className={`item-status ${item.itemType.toLowerCase()}`}>
                        {item.itemType.toUpperCase()}
                    </span>
                </div>



                <h3>{item.itemName}</h3>

                <p>
                    <strong>Category:</strong> {item.category}
                </p>

                <p>
                    <strong>Description:</strong> {item.description}
                </p>

                <p>
                    <strong>Location:</strong> {item.location}
                </p>

                <p>
                    <strong>Date:</strong>{" "}
                    {new Date(item.date).toLocaleDateString("en-IN")}
                </p>

                <p>
                    <strong>Reported by:</strong> {item.postedBy}
                </p>


                <div className="status-section">
                    <h3>Item Status</h3>

                    <span className={`current-status ${(
                        item.status || "Active"
                    ).toLowerCase()}`}>
                        Current Status: {item.status || "Active"}
                    </span>

                    {canUpdateStatus && (
                        <div className="status-actions">
                            {["Active", "Returned", "Resolved"].map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    className={`status-option ${item.status === status ? "selected" : ""
                                        }`}
                                    onClick={() => handleStatusChange(status)}
                                    disabled={
                                        updatingStatus ||
                                        (item.status || "Active") === status
                                    }
                                >
                                    {updatingStatus ? "Updating..." : status}
                                </button>
                            ))}
                        </div>
                    )}
                </div>


                <div className="item-action-buttons">
                    <button
                        className="delete-item-btn"
                        onClick={handleDelete}
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Delete Item"}
                    </button>

                    <button
                        className="details-btn"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>


            </div>
        </div>
    );
}

export default ItemDetails;
