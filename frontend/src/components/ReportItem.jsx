
import { useState } from "react";

function ReportItem({ user, onClose, onItemAdded }) {
    const [formData, setFormData] = useState({
        itemName: "",
        description: "",
        category: "",
        location: "",
        date: "",
        itemType: "Lost",
        image: "",
        postedBy: user?.name || ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/items/add",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${localStorage.getItem("token")}`,
                    },
                    body: JSON.stringify(formData),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to report item");
            }

            alert("Item reported successfully!");

            onItemAdded(data.item);
            onClose();

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="report-overlay">
            <div className="report-form">
                <button className="close-btn" onClick={onClose}>
                    ✕
                </button>

                <h2>Report an Item</h2>
                <p>Provide details about your lost or found item.</p>

                <form onSubmit={handleSubmit}>
                    <label>Item Name</label>
                    <input
                        type="text"
                        name="itemName"
                        value={formData.itemName}
                        onChange={handleChange}
                        placeholder="Enter item name"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe the item"
                        required
                    />

                    <label>Category</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select category</option>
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
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Where was it lost or found?"
                        required
                    />

                    <label>Date</label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                    />

                    <label>Report Type</label>
                    <select
                        name="itemType"
                        value={formData.itemType}
                        onChange={handleChange}
                    >
                        <option value="Lost">Lost Item</option>
                        <option value="Found">Found Item</option>
                    </select>

                    {error && <p className="report-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Report"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ReportItem;
