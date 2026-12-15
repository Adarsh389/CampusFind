import { useState } from "react";
function ItemDetails({ item, currentUser, onClose, onDelete, onItemUpdated }) {
    const [deleting, setDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [savingEdit, setSavingEdit] = useState(false);
    const [editImage, setEditImage] = useState(null);

    const [editData, setEditData] = useState({
        itemName: item?.itemName || "",
        description: item?.description || "",
        category: item?.category || "",
        location: item?.location || "",
        date: item?.date
            ? new Date(item.date).toISOString().split("T")[0]
            : "",
        itemType: item?.itemType || "Lost"
    });

    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        setSavingEdit(true);

        try {
            const uploadData = new FormData();

            Object.entries(editData).forEach(([key, value]) => {
                uploadData.append(key, value);
            });

            if (editImage) {
                uploadData.append("image", editImage);
            }

            const response = await fetch(
                `https://campusfind-backend-i7hu.onrender.com/api/items/${item._id}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: uploadData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update item");
            }

            onItemUpdated(data.item);
            setIsEditing(false);
            setEditImage(null);

            alert("Item updated successfully!");

        } catch (error) {
            alert(error.message);
        } finally {
            setSavingEdit(false);
        }
    };

    const isOwner =
        item?.postedById?.toString() ===
        (currentUser?._id || currentUser?.id)?.toString();

    const canUpdateStatus =
        currentUser && (isOwner || currentUser.role === "admin");
    console.log("Permission Debug:", {
        currentUser,
        itemOwner: item?.postedById,
        isOwner,
        canUpdateStatus
    });
    console.log("EDIT BUTTON CHECK:", {
        itemOwnerId: item?.postedById,
        currentUserId: currentUser?._id || currentUser?.id,
        userRole: currentUser?.role,
        isOwner,
        canUpdateStatus
    });

    const handleDelete = async () => {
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



                {isEditing ? (
                    <>
                        <h2>Edit Item Details</h2>

                        <form onSubmit={handleEditSubmit} className="edit-item-form">

                            {item.image && (
                                <img
                                    src={item.image}
                                    alt={item.itemName}
                                    className="detail-item-image"
                                />
                            )}

                            <label>Item Name</label>
                            <input
                                type="text"
                                name="itemName"
                                value={editData.itemName}
                                onChange={handleEditChange}
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={editData.description}
                                onChange={handleEditChange}
                                required
                            />

                            <label>Category</label>
                            <select
                                name="category"
                                value={editData.category}
                                onChange={handleEditChange}
                                required
                            >
                                <option value="Electronics">Electronics</option>
                                <option value="Accessories">Accessories</option>
                                <option value="Books">Books</option>
                                <option value="Personal Items">Personal Items</option>
                                <option value="Documents">Documents</option>
                                <option value="Others">Others</option>
                            </select>

                            <label>Location</label>
                            <input
                                type="text"
                                name="location"
                                value={editData.location}
                                onChange={handleEditChange}
                                required
                            />

                            <label>Date</label>
                            <input
                                type="date"
                                name="date"
                                value={editData.date}
                                onChange={handleEditChange}
                                required
                            />

                            <label>Report Type</label>
                            <select
                                name="itemType"
                                value={editData.itemType}
                                onChange={handleEditChange}
                            >
                                <option value="Lost">Lost Item</option>
                                <option value="Found">Found Item</option>
                            </select>

                            <label>Replace Item Photo (Optional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];

                                    if (file && file.size > 5 * 1024 * 1024) {
                                        alert("Image must be smaller than 5 MB.");
                                        e.target.value = "";
                                        return;
                                    }

                                    if (file && !file.type.startsWith("image/")) {
                                        alert("Please select a valid image.");
                                        e.target.value = "";
                                        return;
                                    }

                                    setEditImage(file || null);
                                }}
                            />

                            {editImage && (
                                <p>Selected: {editImage.name}</p>
                            )}

                            <div className="item-action-buttons">
                                <button
                                    type="submit"
                                    className="edit-item-btn"
                                    disabled={savingEdit}
                                >
                                    {savingEdit ? "Saving..." : "Save Changes"}
                                </button>

                                <button
                                    type="button"
                                    className="details-btn"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditImage(null);
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <>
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

                        <p><strong>Category:</strong> {item.category}</p>
                        <p><strong>Description:</strong> {item.description}</p>
                        <p><strong>Location:</strong> {item.location}</p>
                        <p>
                            <strong>Date:</strong>{" "}
                            {new Date(item.date).toLocaleDateString("en-IN")}
                        </p>
                        <p><strong>Reported by:</strong> {item.postedBy}</p>

                        <div className="status-section">
                            <h3>Item Status</h3>

                            <span className={`current-status ${(item.status || "Active").toLowerCase()}`}>
                                Current Status: {item.status || "Active"}
                            </span>

                            {canUpdateStatus && (
                                <div className="status-actions">
                                    {["Active", "Returned", "Resolved"].map((status) => (
                                        <button
                                            key={status}
                                            type="button"
                                            className={`status-option ${(item.status || "Active") === status ? "selected" : ""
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

                            {canUpdateStatus && (
                                <button
                                    type="button"
                                    className="edit-item-btn"
                                    onClick={() => setIsEditing(true)}
                                >
                                    Edit Item
                                </button>
                            )}

                            <button
                                type="button"
                                className="delete-item-btn"
                                onClick={() => setShowDeleteConfirm(true)}
                                disabled={deleting}
                            >
                                Delete Item
                            </button>

                            <button
                                className="details-btn"
                                onClick={onClose}
                            >
                                Close
                            </button>

                        </div>
                    </>
                )}
                {showDeleteConfirm && (
                    <div className="delete-confirm-overlay">
                        <div className="delete-confirm-modal">
                            <div className="delete-confirm-icon">⚠️</div>

                            <h3>Delete this item?</h3>

                            <p>
                                Are you sure you want to delete this item?
                                This action cannot be undone.
                            </p>

                            <div className="delete-confirm-actions">
                                <button
                                    type="button"
                                    className="cancel-delete-btn"
                                    onClick={() => setShowDeleteConfirm(false)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="confirm-delete-btn"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? "Deleting..." : "Yes, Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ItemDetails;
