
import { useState, useEffect } from "react";
import "./App.css";
import ItemDetails from "./components/ItemDetails";
import ReportItem from "./components/ReportItem";
import NotificationBell from "./components/NotificationBell";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./components/AdminDashboard";
import UserProfile from "./components/UserProfile";

function App() {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showReportForm, setShowReportForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  const handleReportClick = () => {
    if (currentUser) {
      setShowReportForm(true);
    } else {
      setShowLogin(true);
    }
  };

  // Fetch items from backend
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch(
          "https://campusfind-backend-i7hu.onrender.com/api/items"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch items");
        }

        const data = await response.json();
        setItems(data);
      } catch (error) {
        console.error("Error fetching items:", error);
        setError("Unable to load items. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // Search items

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      `${item.itemName} ${item.category} ${item.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      filterType === "All" || item.itemType === filterType;

    const matchesStatus =
      filterStatus === "All" ||
      (item.status || "Active") === filterStatus;
    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;

    return matchesSearch && matchesType && matchesStatus && matchesCategory;
  });
  const sortedItems = [...filteredItems].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  });
  const totalPages = Math.max(
    1,
    Math.ceil(sortedItems.length / itemsPerPage)
  );

  const paginatedItems = sortedItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterType, filterStatus, filterCategory, sortOrder]);


  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">🔎</span>
          <span>Campus<span className="logo-highlight">Find</span></span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#items">Browse Items</a>
          <a href="#about">About</a>
        </div>


        <div className="nav-actions">
          {currentUser ? (
            <>
              <span>Welcome, {currentUser.name}</span>
              <NotificationBell currentUser={currentUser} />
              <button onClick={() => setShowUserProfile(true)}>
                My Profile
              </button>
              {currentUser.role === "admin" && (
                <button
                  onClick={() => setShowAdminDashboard(true)}
                >
                  Admin Dashboard
                </button>
              )}
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("user");
                  setCurrentUser(null);
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => setShowLogin(true)}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => setShowRegister(true)}
              >
                Sign Up
              </button>
            </>
          )}
        </div>

      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            🎓 Your Campus Lost & Found Portal
          </span>

          <h1>
            Lost Something?
            <br />
            <span>Let's Find It Together.</span>
          </h1>

          <p>
            A smarter way to report lost belongings and find
            items within your college campus. Connect with
            your campus community and reunite with your belongings.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={() =>
                document.getElementById("items").scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              Browse Items →
            </button>

            <button
              className="secondary-btn"
              onClick={handleReportClick}
            >
              + Report an Item
            </button>
          </div>
        </div>

        <div className="hero-illustration">
          <div className="illustration-circle">
            <span>🎒</span>
            <span className="floating-item item-one">🔑</span>
            <span className="floating-item item-two">📱</span>
            <span className="floating-item item-three">👛</span>
          </div>
          <div className="illustration-caption">
            Helping you find what matters.
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <div className="search-heading">
          <h2>Find Your Lost Belongings</h2>
          <p>Search through items reported by your campus community.</p>
        </div>

        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search for wallet, ID card, books..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button>Search</button>
        </div>
        <div className="filter-buttons">
          {["All", "Lost", "Found"].map((type) => (
            <button
              key={type}
              className={filterType === type ? "active-filter" : ""}
              onClick={() => setFilterType(type)}
            >
              {type === "All" ? "All Items" : `${type} Items`}
            </button>
          ))}
        </div>

        <div className="filter-buttons status-filter-buttons">
          {["All", "Active", "Returned", "Resolved"].map((status) => (
            <button
              key={status}
              className={filterStatus === status ? "active-filter" : ""}
              onClick={() => setFilterStatus(status)}
            >
              {status === "All" ? "All Statuses" : status}
            </button>
          ))}
        </div>
        <div className="category-filter-container">
          <label htmlFor="categoryFilter">Filter by Category:</label>

          <select
            id="categoryFilter"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
            <option value="Books">Books</option>
            <option value="Personal Items">Personal Items</option>
            <option value="Documents">Documents</option>
            <option value="Others">Others</option>
          </select>
        </div>

        {/* Clear All Filters */}
        <div className="clear-filters-container">
          <button
            type="button"
            className="clear-filters-btn"
            onClick={() => {
              setSearch("");
              setFilterType("All");
              setFilterStatus("All");
              setFilterCategory("All");
              setSortOrder("newest");
            }}
          >
            Clear All Filters
          </button>
        </div>

      </section>

      {/* Statistics */}
      <section className="stats-section">
        <div className="stat">
          <h2>{items.length}</h2>
          <p>Items Reported</p>
        </div>
        <div className="stat">
          <h2>{items.filter(item => item.itemType === "Found").length}</h2>
          <p>Found Items</p>
        </div>
        <div className="stat">
          <h2>{items.filter(item => item.itemType === "Lost").length}</h2>
          <p>Lost Items</p>
        </div>
        <div className="stat">
          <h2>
            {items.filter(item => (item.status || "Active") === "Active").length}
          </h2>
          <p>Active Reports</p>
        </div>
      </section>

      {/* Recent Items */}
      <section className="items-section" id="items">
        <div className="section-heading">
          <div>
            <span className="section-tag">CAMPUS COMMUNITY</span>
            <h2>Recently Reported Items</h2>
            <p>Explore the latest lost and found reports.</p>
          </div>
          <a href="#items">View All →</a>
        </div>
        <div className="sort-container">
          <label htmlFor="sortOrder">Sort By Date:</label>

          <select
            id="sortOrder"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
        <div className="items-grid">

          {loading ? (
            <p>Loading items...</p>
          ) : error ? (
            <p className="no-results">{error}</p>
          ) : sortedItems.length > 0 ? (
            paginatedItems.map((item) => (
              <div className="item-card" key={item._id}>
                <div className="item-image">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.itemName}
                      className="item-photo"
                    />
                  ) : (
                    <span className="item-emoji">📦</span>
                  )}

                  <span
                    className={`item-status ${item.itemType.toLowerCase()}`}
                  >
                    {item.itemType.toUpperCase()}
                  </span>
                  {item.status && item.status !== "Active" && (
                    <span className={`resolution-badge ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  )}
                </div>

                <div className="item-details">
                  <span className="item-category">
                    {item.category}
                  </span>

                  <h3>{item.itemName}</h3>

                  <p>📍 {item.location}</p>

                  <p>
                    📅 {new Date(item.date).toLocaleDateString("en-IN")}
                  </p>

                  <button
                    className="details-btn"
                    onClick={() => setSelectedItem(item)}
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-results">
              No matching items found. Try another search.
            </p>
          )}

        </div>
        {sortedItems.length > itemsPerPage && (
          <div className="pagination-container">

            <button
              type="button"
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              ← Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                type="button"
                className={`pagination-page ${currentPage === page ? "active-page" : ""}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next →
            </button>

          </div>
        )}
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <h2>Making Campus Life Easier</h2>
        <p>
          Our mission is to make finding lost belongings simple,
          quick, and accessible for every student.
        </p>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="logo">
          🔎 Campus<span className="logo-highlight">Find</span>
        </div>
        <p>Connecting lost belongings with their owners.</p>
        <p>© 2026 CampusFind. All rights reserved.</p>
      </footer>
      {showAdminDashboard && currentUser?.role === "admin" && (
        <AdminDashboard
          isSuperAdmin={currentUser?.isSuperAdmin}
          onClose={() => setShowAdminDashboard(false)}
        />
      )}
      {showUserProfile && currentUser && (
        <UserProfile
          currentUser={currentUser}
          onClose={() => setShowUserProfile(false)}
          onAccountDeleted={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setCurrentUser(null);
            setShowUserProfile(false);
          }}
        />
      )}
      {showReportForm && (
        <ReportItem
          user={currentUser}
          onClose={() => setShowReportForm(false)}
          onItemAdded={(newItem) => {
            setItems((previousItems) => [newItem, ...previousItems]);
          }}
        />
      )}
      {/* Item Details Popup */}
      {selectedItem && (
        <ItemDetails
          item={selectedItem}
          currentUser={currentUser}
          onItemUpdated={(updatedItem) => {
            setItems((previousItems) =>
              previousItems.map((item) =>
                item._id === updatedItem._id ? updatedItem : item
              )
            );

            setSelectedItem(updatedItem);
          }}
          onClose={() => setSelectedItem(null)}
          onDelete={(deletedId) => {
            setItems((previousItems) =>
              previousItems.filter((item) => item._id !== deletedId)
            );
          }}
        />
      )}

      {showLogin && (
        <Login
          onLogin={(user) => {
            setCurrentUser(user);
            setShowLogin(false);
          }}
          onSwitchToRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
          onClose={() => setShowLogin(false)}
        />
      )}

      {showRegister && (
        <Register
          onRegister={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
          onSwitchToLogin={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
          onClose={() => setShowRegister(false)}
        />
      )}

    </div>

  );
}

export default App;
