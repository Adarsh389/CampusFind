import { useState } from "react";
function ItemDetails({ item, onClose, onDelete }) {
    const [deleting, setDeleting] = useState(false);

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
