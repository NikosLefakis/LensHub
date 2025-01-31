import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import MessageModal from "./MessageModal";
import "../styles/Dashboard.css";
import { FaShoppingCart } from "react-icons/fa";

const Dashboard = () => {
  const navigate = useNavigate();
  const [itemsForSale, setItemsForSale] = useState([]);
  const [itemsForRent, setItemsForRent] = useState([]);
  const [itemsForTrade, setItemsForTrade] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/dashboard") {
      setSelectedCategory(""); // Reset της κατηγορίας όταν πας στην αρχική
      setSearchQuery(""); // Προαιρετικά reset και της αναζήτησης
    }
  }, [location.pathname]);

  useEffect(() => {
    const isLoggedIn = JSON.parse(localStorage.getItem("isLoggedIn"));

    if (!isLoggedIn || isLoggedIn !== "true") {
      navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const saleResponse = await fetch(
          "http://localhost/my-api/get_items_for_sale.php"
        );
        const rentResponse = await fetch(
          "http://localhost/my-api/get_items_for_rent.php"
        );
        const tradeResponse = await fetch(
          "http://localhost/my-api/get_items_for_trade.php"
        );

        const saleData = await saleResponse.json();
        const rentData = await rentResponse.json();
        const tradeData = await tradeResponse.json();

        // Επεξεργασία δεδομένων πριν το set
        if (saleData.success) {
          setItemsForSale(
            saleData.items.map((item) => ({
              ...item,
              EquipmentID: item.EquipmentID, // Βεβαιώνεται ότι το EquipmentID περνάει σωστά
            }))
          );
        }

        if (rentData.success) {
          setItemsForRent(
            rentData.items.map((item) => ({
              ...item,
              EquipmentID: item.EquipmentID, // Ανάθεση του EquipmentID για Rent
            }))
          );
        }

        if (tradeData.success) {
          setItemsForTrade(
            tradeData.items.map((item) => ({
              ...item,
              EquipmentID: item.EquipmentID, // Ανάθεση του EquipmentID για Trade
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching items:", error);
      }
    };
    fetchItems();
  }, []);

  const filteredItemsForSale = itemsForSale.filter(
    (item) =>
      (!selectedCategory || item.CategoryName === selectedCategory) &&
      item.EquipmentName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCardClick = (item) => {
    // Χρησιμοποιούμε μόνο το EquipmentID για συνέπεια
    setSelectedItem({
      ...item,
      EquipmentID: item.EquipmentID, // Σιγουρεύουμε ότι το EquipmentID περνά σωστά
    });

    if (!item.EquipmentID) {
      console.error("Missing EquipmentID in item:", item);
    }

    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  // const [isExpanded, setIsExpanded] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});

  const toggleExpand = (e, itemId) => {
    e.stopPropagation(); // Σταματά τη διάδοση του event στο parent

    setExpandedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId], // Αντιστρέφει την κατάσταση μόνο για αυτήν την κάρτα
    }));
  };

  return (
    <>
      <Navbar
        onSearch={(query) => setSearchQuery(query)}
        onCategorySelect={(category) => setSelectedCategory(category)}
      />
      <div className="dashboard-container">
        {/* Sale Section */}
        <div className="section">
          <h2>
            <span style={{ marginRight: "10px", color: "#ff8800" }}>🛒</span>
            Items for Sale
          </h2>
          <div className="items-container">
            {filteredItemsForSale.length > 0 ? (
              filteredItemsForSale.map((item) => (
                <div className="item-card" key={item.ItemID}>
                  <img
                    src={item.Image}
                    alt={item.EquipmentName}
                    className="item-image"
                  />
                  <div className="item-price-container">${item.Price}</div>
                  <h3 className="item-title">{item.EquipmentName}</h3>
                  {/* Περισσότερες πληροφορίες με dropdown effect */}
                  {/* Εμφάνιση επιπλέον περιγραφής αν είναι expanded */}
                  {expandedItems[item.ItemID] && (
                    <p className="description">
                      <strong>Category:</strong> {item.CategoryName}
                      <br></br>
                      <strong>Serial Number:</strong> {item.SerialNumber}
                      <br></br>
                      <strong>Description:</strong> {item.Description}
                    </p>
                  )}
                  {/* Κουμπί Show More / Less */}
                  {/* Κουμπί για εμφάνιση περισσότερων πληροφοριών */}
                  <button
                    className="toggle-button"
                    onClick={(e) => toggleExpand(e, item.ItemID)}
                  >
                    {expandedItems[item.ItemID] ? "Show Less" : "Show More"}
                  </button>
                  <button
                    className="add-to-cart-button"
                    onClick={(e) => {
                      e.stopPropagation();
                     
                    }}
                  >
                    <FaShoppingCart style={{ marginRight: "8px" }} />
                    Add to Cart
                  </button>
                </div>
              ))
            ) : (
              <p>No items for this category.</p>
            )}
          </div>
        </div>

        {/* Rent Section */}
        <div className="section">
          <h2>
            <span style={{ marginRight: "10px", color: "#ff8800" }}>💵</span>
            Items for Rent
          </h2>
          <div className="items-container">
            {itemsForRent.length > 0 ? (
              itemsForRent.map((item) => (
                <div
                  className="item-card"
                  key={item.ItemID}
                  onClick={() => handleCardClick({ ...item, ItemType: "Rent" })} // Προσθήκη ItemType
                >
                  <img
                    src={item.Image}
                    alt={item.EquipmentName}
                    className="item-image"
                  />
                  <div className="item-price-container">${item.Price}</div>
                  <h3 className="item-title">{item.EquipmentName}</h3>
                  {expandedItems[item.ItemID] && (
                    <p className="description">
                      <strong>Category:</strong> {item.CategoryName}
                      <br></br>
                      <strong>Serial Number:</strong> {item.SerialNumber}
                      <br></br>
                      <strong>Description:</strong> {item.Description}
                    </p>
                  )}
                  <button
                    className="toggle-button"
                    onClick={(e) => toggleExpand(e, item.ItemID)}
                  >
                    {expandedItems[item.ItemID] ? "Show Less" : "Show More"}
                  </button>

                  <div className="user-info">
                    {item.UserImage ? (
                      <img
                        src={item.UserImage}
                        alt={item.UserName}
                        className="user-image"
                      />
                    ) : (
                      <span>No image available</span>
                    )}
                    <p>
                      This item is available for renting by{" "}
                      <strong>{item.UserName}</strong>.
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p>No items available for rent.</p>
            )}
          </div>
        </div>

        {/* Trade Section */}
        <div className="section">
          <h2>
            <span style={{ marginRight: "10px", color: "#ff8800" }}>🔄</span>
            Items for Trade
          </h2>
          <div className="items-container">
            {itemsForTrade.length > 0 ? (
              itemsForTrade.map((item) => (
                <div
                  className="item-card"
                  key={item.ItemID}
                  onClick={() =>
                    handleCardClick({ ...item, ItemType: "Trade" })
                  } // Προσθήκη ItemType
                >
                  <img
                    src={item.Image}
                    alt={item.EquipmentName}
                    className="item-image"
                  />
                  <h3 className="item-title">{item.EquipmentName}</h3>
                  {expandedItems[item.ItemID] && (
                    <p className="description">
                      <strong>Category:</strong> {item.CategoryName}
                      <br></br>
                      <strong>Serial Number:</strong> {item.SerialNumber}
                      <br></br>
                      <strong>Description:</strong> {item.Description}
                    </p>
                  )}
                  <button
                    className="toggle-button"
                    onClick={(e) => toggleExpand(e, item.ItemID)}
                  >
                    {expandedItems[item.ItemID] ? "Show Less" : "Show More"}
                  </button>

                  <div className="user-info">
                    {item.UserImage ? (
                      <img
                        src={item.UserImage}
                        alt={item.UserName}
                        className="user-image"
                      />
                    ) : (
                      <span>No image available</span>
                    )}
                    <p>
                      This item is available for trading by{" "}
                      <strong>{item.UserName}</strong>.
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p>No items available for trade.</p>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      <MessageModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        item={selectedItem || {}} 
      />
    </>
  );
};

export default Dashboard;
