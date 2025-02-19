import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import MessageModal from "./MessageModal";
import "../styles/Dashboard.css";
import { FaShoppingCart } from "react-icons/fa";
import EquipmentImagesCarousel from "./EquipmentImagesCarousel";

const Dashboard = () => {

  const navigate = useNavigate();
  const [itemsForSale, setItemsForSale] = useState([]);
  const [itemsForRent, setItemsForRent] = useState([]);
  const [itemsForTrade, setItemsForTrade] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});

  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/dashboard") {
      setSelectedCategory(""); 
      setSearchQuery("");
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

        if (saleData.success) {
          setItemsForSale(
            saleData.items.map((item) => ({
              ...item,
              EquipmentID: item.EquipmentID,
            }))
          );
        }

        if (rentData.success) {
          setItemsForRent(
            rentData.items.map((item) => ({
              ...item,
              EquipmentID: item.EquipmentID,
            }))
          );
        }

        if (tradeData.success) {
          setItemsForTrade(
            tradeData.items.map((item) => ({
              ...item,
              EquipmentID: item.EquipmentID,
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
    setSelectedItem({
      ...item,
      EquipmentID: item.EquipmentID,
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

  const toggleExpand = (e, itemId) => {
    e.stopPropagation();

    setExpandedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const [expandedTheftReports, setExpandedTheftReports] = useState({});

  const toggleTheftReport = (itemId) => {
    setExpandedTheftReports((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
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
          <div className="section-header">
            <div className="animated-line left"></div>

            <h2>
              <span style={{ marginRight: "5px", color: "#ff8800" }}>🛒</span>
              Items for Sale
            </h2>

            <div className="animated-line right"></div>
          </div>

          <div className="items-container">
            {filteredItemsForSale.length > 0 ? (
              filteredItemsForSale.map((item) => (
                <div className="item-card" key={item.ItemID}>
                  <div className="item-image-container">
                    <EquipmentImagesCarousel
                      key={item.ItemID}
                      images={Array.isArray(item.Images) ? item.Images : []}
                      name={item.EquipmentName}
                    />
                  </div>

                  <div className="item-price-container">${item.Price}</div>
                  <h3 className="item-title">{item.EquipmentName}</h3>

                  {expandedItems[item.ItemID] && (
                    <div className="description">
                      <p>
                        <strong>Category:</strong> {item.CategoryName}
                      </p>
                      <p>
                        <strong>Serial Number:</strong> {item.SerialNumber}
                      </p>
                      <p>
                        <strong>Description:</strong> {item.Description}
                      </p>

                      <p>
                        <strong>Situation:</strong>{" "}
                        <span
                          className={`situation-badge ${
                            item.Situation === "Active"
                              ? "situation-active"
                              : item.Situation === "Stolen"
                              ? "situation-stolen"
                              : "situation-default"
                          }`}
                        >
                          {item.Situation || "Unknown"}
                        </span>
                      </p>

                      {item.Situation === "Stolen" && item.ReportLocation && (
                        <>
                          <button
                            className="toggle-button2"
                            onClick={() => toggleTheftReport(item.ItemID)}
                          >
                            {expandedTheftReports[item.ItemID]
                              ? "Hide Theft Report"
                              : "Show Theft Report"}
                          </button>

                          {expandedTheftReports[item.ItemID] && (
                            <div className="theft-report">
                              <h3>Theft Report</h3>
                              <p>
                                <strong>Location:</strong> {item.ReportLocation}
                              </p>
                              <p>
                                <strong>Description:</strong>{" "}
                                {item.IncidentDescription}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* Show More Button */}
                  <button
                    className="toggle-button"
                    onClick={(e) => toggleExpand(e, item.ItemID)}
                  >
                    {expandedItems[item.ItemID] ? "Show Less" : "Show More"}
                  </button>
                  <button
                    className="add-to-cart-button"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FaShoppingCart style={{ marginRight: "8px" }} />
                    Add to Cart
                  </button>

                  {/* Seller Info */}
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
                      This item is available for selling by{" "}
                      <strong>{item.UserName}</strong>.
                    </p>
                    {item.comment && (
                      <div className="trade-comment">{item.comment}</div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p>No items for this category.</p>
            )}
          </div>
        </div>

        {/* Rent Section */}
        <div className="section">
          <div className="section-header">
            <div className="animated-line left"></div>

            <h2>
              <span style={{ marginRight: "5px", color: "#ff8800" }}>💵</span>
              Items for Rent
            </h2>

            <div className="animated-line right"></div>
          </div>

          <div className="items-container">
            {itemsForRent.length > 0 ? (
              itemsForRent.map((item) => (
                <div
                  className="item-card"
                  key={item.ItemID}
                  onClick={() => handleCardClick({ ...item, ItemType: "Rent" })}
                >
                  <div className="item-image-container">
                    <EquipmentImagesCarousel
                      key={item.ItemID}
                      images={Array.isArray(item.Images) ? item.Images : []}
                      name={item.EquipmentName}
                    />
                  </div>
                  <div className="item-price-container">${item.Price}</div>
                  <h3 className="item-title">{item.EquipmentName}</h3>

                  {expandedItems[item.ItemID] && (
                    <div className="description">
                      <p>
                        <strong>Category:</strong> {item.CategoryName}
                      </p>
                      <p>
                        <strong>Serial Number:</strong> {item.SerialNumber}
                      </p>
                      <p>
                        <strong>Description:</strong> {item.Description}
                      </p>

                      <p>
                        <strong>Situation:</strong>{" "}
                        <span
                          className={`situation-badge ${
                            item.Situation === "Active"
                              ? "situation-active"
                              : item.Situation === "Stolen"
                              ? "situation-stolen"
                              : "situation-default"
                          }`}
                        >
                          {item.Situation || "Unknown"}
                        </span>
                      </p>

                      {item.Situation === "Stolen" && item.ReportLocation && (
                        <>
                          <button
                            className="toggle-button2"
                            onClick={() => toggleTheftReport(item.ItemID)}
                          >
                            {expandedTheftReports[item.ItemID]
                              ? "Hide Theft Report"
                              : "Show Theft Report"}
                          </button>

                          {expandedTheftReports[item.ItemID] && (
                            <div className="theft-report">
                              <h3>Theft Report</h3>
                              <p>
                                <strong>Location:</strong> {item.ReportLocation}
                              </p>
                              <p>
                                <strong>Description:</strong>{" "}
                                {item.IncidentDescription}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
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
                    {item.comment && (
                      <p className="trade-comment">{item.comment}</p>
                    )}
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
          <div className="section-header">
            <div className="animated-line left"></div>

            <h2>
              <span style={{ marginRight: "5px", color: "#ff8800" }}>🔄</span>
              Items for Trade
            </h2>

            <div className="animated-line right"></div>
          </div>

          <div className="items-container">
            {itemsForTrade.length > 0 ? (
              itemsForTrade.map((item) => (
                <div
                  className="item-card"
                  key={item.ItemID}
                  onClick={() =>
                    handleCardClick({ ...item, ItemType: "Trade" })
                  }
                >
                  <div className="item-image-container">
                    <EquipmentImagesCarousel
                      key={item.ItemID}
                      images={Array.isArray(item.Images) ? item.Images : []}
                      name={item.EquipmentName}
                    />
                  </div>
                  <h3 className="item-title">{item.EquipmentName}</h3>

                  {expandedItems[item.ItemID] && (
                    <div className="description">
                      <p>
                        <strong>Category:</strong> {item.CategoryName}
                      </p>
                      <p>
                        <strong>Serial Number:</strong> {item.SerialNumber}
                      </p>
                      <p>
                        <strong>Description:</strong> {item.Description}
                      </p>

                      <p>
                        <strong>Situation:</strong>{" "}
                        <span
                          className={`situation-badge ${
                            item.Situation === "Active"
                              ? "situation-active"
                              : item.Situation === "Stolen"
                              ? "situation-stolen"
                              : "situation-default"
                          }`}
                        >
                          {item.Situation || "Unknown"}
                        </span>
                      </p>

                      {item.Situation === "Stolen" && item.ReportLocation && (
                        <>
                          <button
                            className="toggle-button2"
                            onClick={() => toggleTheftReport(item.ItemID)}
                          >
                            {expandedTheftReports[item.ItemID]
                              ? "Hide Theft Report"
                              : "Show Theft Report"}
                          </button>

                          {expandedTheftReports[item.ItemID] && (
                            <div className="theft-report">
                              <h3>Theft Report</h3>
                              <p>
                                <strong>Location:</strong> {item.ReportLocation}
                              </p>
                              <p>
                                <strong>Description:</strong>{" "}
                                {item.IncidentDescription}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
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

                    <div className="user-details">
                      <p>
                        This item is available for trading by{" "}
                        <strong>{item.UserName}</strong>.
                      </p>

                      {item.comment && (
                        <p className="trade-comment">{item.comment}</p>
                      )}
                    </div>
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
