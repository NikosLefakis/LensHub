import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";
import {
  FaBars,
  FaSearch,
  FaUser,
  FaEnvelope,
  FaShoppingCart,
} from "react-icons/fa";
import Login from "./Login";
import Chat from "./Chat";
import TrackingModal from "./TrackingModal";

const Navbar = ({ onSearch, onCategorySelect }) => {
  
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [serialNumber, setSerialNumber] = useState("");

  const [, setError] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("useremail")
  );

  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [equipmentData, setEquipmentData] = useState(null);
  const [equipmentHistory, setEquipmentHistory] = useState([]);
  const { useremail } = {};
  const [messageSearch, setMessageSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const messagesRef = useRef(null);
  const profileRef = useRef(null);
  const cartRef = useRef(null);

  useEffect(() => {
    const checkLoginStatus = () => {
      const useremail = localStorage.getItem("useremail");
      setIsLoggedIn(!!useremail);
    };

    checkLoginStatus();
    window.addEventListener("storage", checkLoginStatus);

    return () => window.removeEventListener("storage", checkLoginStatus);
  }, []);

  useEffect(() => {
    const loggedInStatus = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(loggedInStatus);
  }, [isLoginModalOpen]);

  useEffect(() => {
    const storedEmail = localStorage.getItem("useremail");
    setIsLoggedIn(!!storedEmail);
  }, [useremail]);

  const toggleLoginModal = () => {
    setIsLoginModalOpen((prev) => !prev);
  };

  const openChat = (msg) => {
    setSelectedMessage(msg);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const toggleMessages = () => {
    setIsMessagesOpen((prev) => !prev);
    if (!isMessagesOpen) {
      fetchMessages();
    }
  };

  const handleClickOutside = (event) => {
    if (messagesRef.current && !messagesRef.current.contains(event.target)) {
      setIsMessagesOpen(false);
    }

    if (profileRef.current && !profileRef.current.contains(event.target)) {
      setIsDropdownOpen(false);
    }
    if (cartRef.current && !cartRef.current.contains(event.target)) {
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("useremail");
    localStorage.setItem("isLoggedIn", "false");
    setIsLoggedIn(false);
    setIsDropdownOpen(false);
    navigate("/");
  };

  const handleLogin = () => {
    localStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
    setIsLoginModalOpen(false);
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (onSearch) {
      onSearch(query);
    }
  };

  const handleSerialSearch = async () => {
    if (!serialNumber) return;

    try {
      const response = await fetch(
        `http://localhost/my-api/get_tracking_log.php?serial=${serialNumber}`
      );
      const data = await response.json();

      if (data.success) {
        setEquipmentData(data.equipment);
        setEquipmentHistory(data.history);
      } else {
        alert(data.message);
      }

      setIsTrackingModalOpen(true);
    } catch (error) {
      console.error("Error fetching tracking history:", error);
    }
  };

  const handleCategoryClick = (category) => {
    if (onCategorySelect) {
      onCategorySelect(category);
    }
    closeMenu();
  };

  useEffect(() => {
    const fetchUserID = async () => {
      const email = localStorage.getItem("useremail");
      if (!email) {
        setError("User email not available.");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost/my-api/get_user_id.php",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email }),
          }
        );

        const data = await response.json();
        if (data.success) {
          localStorage.setItem("userID", data.userId);
        } else {
          setError(data.message || "Failed to retrieve UserID.");
        }
      } catch (error) {
        console.error("Error fetching UserID:", error);
        setError("Failed to fetch UserID.");
      }
    };

    fetchUserID();
  }, []);

  const fetchMessages = useCallback(async () => {
    const userEmail = localStorage.getItem("useremail");

    if (!userEmail) {
      return;
    }

    try {
      const response = await fetch("http://localhost/my-api/get_messages.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userEmail,
          searchQuery: messageSearch,
          filterDate,
        }),
      });

      const text = await response.text();

      if (!text.trim()) {
        throw new Error("Empty response from server");
      }

      const data = JSON.parse(text);
      if (data.success) {
        setMessages(data.messages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error("Network error fetching messages:", error);
    }
  }, [messageSearch, filterDate]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleDeleteMessage = async (messageID) => {
    try {
      const response = await fetch(
        "http://localhost/my-api/delete_message.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ MessageID: messageID }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessages((prevMessages) =>
          prevMessages.filter((msg) => msg.MessageID !== messageID)
        );
      } else {
        console.error("Failed to delete message:", data.message);
      }
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  const handleProfileClick = () => {
    if (!isLoggedIn) {
      toggleLoginModal();
    } else {
      setIsDropdownOpen((prev) => !prev);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <button className="menu-icon" onClick={toggleMenu}>
          <FaBars />
        </button>

        <div
          className="navbar-logo"
          onClick={() => navigate("/dashboard")}
          style={{ marginLeft: "20px", cursor: "pointer" }}
        >
          LensHub
        </div>

        <div className="navbar-search">
          <input
            type="text"
            placeholder="Search for kit"
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>

        <div className="navbar-track">
          <input
            type="text"
            placeholder="Enter Serial Number"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSerialSearch();
              }
            }}
          />
          <button className="search-button" onClick={handleSerialSearch}>
            <FaSearch />
          </button>
        </div>

        {/* Modal Tracking */}
        <TrackingModal
          isOpen={isTrackingModalOpen}
          onClose={() => setIsTrackingModalOpen(false)}
          equipmentData={equipmentData}
          equipmentHistory={equipmentHistory}
        />

        <div className="navbar-right">
          <div className="sell-link">
            <p>TRADE IN YOUR ACCESSORIES</p>
            <span
              className="trade-placeholder"
              onClick={() => navigate("/profile")}
              style={{ cursor: "pointer" }}
            >
              Start selling/trading/renting &gt;
            </span>
          </div>
        </div>

        <div className="navbar-right">
          <div className="cart-dropdown">
            <FaShoppingCart className="icon" />
          </div>

          {/* Messages Icon */}
          <div ref={messagesRef} className="messages-dropdown">
            <FaEnvelope
              className="icon messages-icon"
              onClick={toggleMessages}
            />

            {isMessagesOpen && (
              <div className="messages-menu">
                <h2 className="messages-title">Your Messages</h2>

                <div className="message-filters">
                  <input
                    type="text"
                    className="message-search"
                    placeholder="🔍 Search messages..."
                    value={messageSearch}
                    onChange={(e) => setMessageSearch(e.target.value)}
                  />

                  <select
                    className="message-filter-dropdown"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                  >
                    <option value="">📆 All Time</option>
                    <option value="7">📅 Last 7 Days</option>
                    <option value="30">📅 Last 30 Days</option>
                    <option value="90">📅 Last 3 Months</option>
                    <option value="180">📅 Last 6 Months</option>
                    <option value="365">📅 Last 1 Year</option>
                  </select>
                </div>

                {/*  Message List */}
                {!isLoggedIn ? (
                  <p className="no-messages">
                    Please log in to view your messages.
                  </p>
                ) : messages.length > 0 ? (
                  messages.map((msg) => (
                    <div
                      key={msg.MessageID}
                      className="message-item"
                      onClick={() => openChat(msg)}
                    >
                      <div className="message-header">
                        {msg.SenderImage ? (
                          <img
                            src={msg.SenderImage}
                            alt={msg.SenderName}
                            className="sender-image"
                          />
                        ) : (
                          <div className="default-user-image">N/A</div>
                        )}
                        <div className="message-info">
                          <span className="message-receiver">
                            <strong>{msg.SenderName}</strong>
                          </span>
                          <span className="message-time">
                            {msg.timestamp
                              ? new Date(msg.timestamp).toLocaleDateString(
                                  "en-GB",
                                  {
                                    year: "numeric",
                                    month: "2-digit",
                                    day: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )
                              : "Unknown Date"}
                          </span>
                        </div>
                        <button
                          className="delete-message-icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMessage(msg.MessageID);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                      <p className="message-text">{msg.MessageText}</p>
                      <p className="message-meta">
                        Item: <strong>{msg.ItemName}</strong>
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="no-messages">No messages found.</p>
                )}
              </div>
            )}
          </div>

          {/*Chat */}
          {selectedMessage && (
            <Chat
              selectedMessage={selectedMessage}
              onClose={() => setSelectedMessage(null)}
            />
          )}

          {/* Profile Icon */}
          <div ref={profileRef} className="profile-dropdown">
            <FaUser className="icon user-icon" onClick={handleProfileClick} />
            {isLoggedIn && isDropdownOpen && (
              <div className="dropdown-menu">
                <button
                  onClick={() => navigate("/profile")}
                  className="dropdown-item"
                >
                  Manage Profile
                </button>
                <button onClick={handleLogout} className="dropdown-item">
                  Logout
                </button>
              </div>
            )}

            {/* Login Modal */}
            {isLoginModalOpen && (
              <div className="modal">
                <Login
                  onLogin={handleLogin}
                  closeModal={() => setIsLoginModalOpen(false)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {isMenuOpen && <div className="overlay" onClick={closeMenu}></div>}

      <div className={`offcanvas-menu ${isMenuOpen ? "open" : ""}`}>
        <ul className="menu-categories">
          <li onClick={() => handleCategoryClick("DSLR Cameras")}>
            DSLR Cameras
          </li>
          <li onClick={() => handleCategoryClick("Mirrorless Cameras")}>
            Mirrorless Cameras
          </li>
          <li onClick={() => handleCategoryClick("Lenses")}>Lenses</li>
          <li onClick={() => handleCategoryClick("Tripods")}>Tripods</li>
          <li onClick={() => handleCategoryClick("Supports & Rigs")}>
            Supports & Rigs
          </li>
          <li onClick={() => handleCategoryClick("Lighting")}>Lighting</li>
          <li onClick={() => handleCategoryClick("Memory Cards & Readers")}>
            Memory Cards & Readers
          </li>
          <li onClick={() => handleCategoryClick("Action Camera Accessories")}>
            Action Camera Accessories
          </li>
          <li onClick={() => handleCategoryClick("Batteries & Chargers")}>
            Batteries & Chargers
          </li>
          <li onClick={() => handleCategoryClick("Remotes")}>Remotes</li>
          <li onClick={() => handleCategoryClick("Viewfinders")}>
            Viewfinders
          </li>
          <li onClick={() => handleCategoryClick("Adapters")}>Adapters</li>
          <li onClick={() => handleCategoryClick("Grips")}>Grips</li>
          <li onClick={() => handleCategoryClick("Optics")}>Optics</li>
        </ul>
      </div>

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="modal">
          <Login closeModal={() => setIsLoginModalOpen(false)} />
        </div>
      )}
    </nav>
  );
};

export default Navbar;
