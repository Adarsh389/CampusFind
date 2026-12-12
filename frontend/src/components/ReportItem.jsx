
import { useState } from "react";

function ReportItem({ user, onClose, onItemAdded }) {
    const [formData, setFormData] = useState({
        itemName: "",
        description: "",
        category: "",
        location: "",
        date: "",
        itemType: "Lost"
    });

    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) {
            setImageFile(null);
            return;
        }

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setImageFile(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const uploadData = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                uploadData.append(key, value);
            });

            if (imageFile) {
                uploadData.append("image", imageFile);
            }

            const response = await fetch(
                "https://campusfind-backend-i7hu.onrender.com/api/items/add",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: uploadData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || data.message || "Unable to report item"
                );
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

                    <label>Upload Item Photo (Optional)</label>
                    <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleImageChange}
                    />

                    {imageFile && (
                        <p style={{ color: "#15803d", fontSize: "13px" }}>
                            Selected: {imageFile.name}
                        </p>
                    )}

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
                        {loading ? "Uploading..." : "Submit Report"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ReportItem;
