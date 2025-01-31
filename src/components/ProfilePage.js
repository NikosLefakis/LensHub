import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProfilePage.css";
import { FaArrowLeft } from "react-icons/fa";
import Navbar from "./Navbar";
import { AiOutlineCheck } from "react-icons/ai";
import { FaTimes } from "react-icons/fa";

const email_l = localStorage.getItem("useremail");

const ProfilePage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [successMessages, setSuccessMessages] = useState({});
  const [rentErrors, setRentErrors] = useState({}); //for  rent messages

  const [, setLoadingImage] = useState(true); // Για να ελέγχουμε τη φόρτωση της εικόνας

  // State για το modal και το serial number
  const [showModal, setShowModal] = useState(false);
  const [selectedSerialNumber, setSelectedSerialNumber] = useState(null);

  // State για τη φόρμα
  const [formData, setFormData] = useState({
    reportLocation: "",
    incidentDescription: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchUserId = async () => {
    const userEmail = localStorage.getItem("useremail");
    if (!userEmail) {
      return null; // Επιστρέφει null αν το email δεν υπάρχει
    }

    try {
      const response = await fetch("http://localhost/my-api/get_user_id.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: userEmail }),
      });

      const result = await response.json();
      if (result.success) {
        return result.userId; // Επιστρέφει το userId
      } else {
        console.error("Failed to retrieve user ID:", result.message);
        return null;
      }
    } catch (error) {
      console.error("Error fetching user ID:", error);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userId = await fetchUserId(); // Ανάκτηση του userId μέσω της συνάρτησης fetchUserId
    if (!userId) {
      setMessage2("Missing required field: userId");
      setMessageType2("error");
      return;
    }

    try {
      const response = await fetch("http://localhost/my-api/report_theft.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId, // Προσθήκη του userId στο αίτημα
          reportLocation: formData.reportLocation,
          incidentDescription: formData.incidentDescription,
          serialNumber: selectedSerialNumber,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setMessage2("Theft report submitted successfully!");
        setMessageType2("success");
        setFormData({
          reportLocation: "",
          incidentDescription: "",
        });
        setShowModal(false);
      } else if (response.status === 409) {
        setMessage2("A report already exists for this serial number.");
        setMessageType2("error");
      } else {
        setMessage2(result.message || "Failed to submit report.");
        setMessageType2("error");
      }
    } catch (error) {
      setMessage2("An error occurred while submitting the report.");
      setMessageType2("error");
    }
  };

  const [message2, setMessage2] = useState("");
  const [messageType2, setMessageType2] = useState("");

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "MyProfile"
  );
  // const [user, setUser] = useState({ name: "", surname: "" });
  const [user, setUser] = useState({
    name: "",
    surname: "",
    profilePicture: null,
  });
  const [equipments, setEquipments] = useState([]);
  const [newEquipment, setNewEquipment] = useState({
    name: "",
    serialNumber: "",
    price: "",
    situation: "Active",
    description: "",
    image: null,
    categoryId: "",
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const [rentPrices, setRentPrices] = useState({});
  const [rentInputVisible, setRentInputVisible] = useState({});

  const [uploadMessage, setUploadMessage] = useState("");

  const handleProfilePictureChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];

      const formData = new FormData();
      formData.append("profilePicture", selectedFile);
      formData.append("email", localStorage.getItem("useremail"));

      try {
        const response = await fetch(
          "http://localhost/my-api/upload_profile_picture.php",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();

        if (data.success) {
          setUploadMessage(data.message || "");

          // **🔹 Ανανεώνουμε άμεσα την εικόνα**
          fetchProfilePicture();
        } else {
          setUploadMessage(data.message || "Failed to upload profile picture.");
        }
      } catch (error) {
        console.error("Error uploading profile picture:", error);
      }
    }
  };

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await fetch(
          "http://localhost/my-api/get_user_info.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email_l }),
          }
        );
        const data = await response.json();
        if (data.success) {
          setUser({
            name: data.user.Name,
            surname: data.user.Surname,
            profilePicture: null, // Αρχικά null, θα ενημερωθεί από το άλλο useEffect
          });
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    fetchUserInfo();
  }, []);

  const fetchProfilePicture = useCallback(async () => {
    try {
      const email = localStorage.getItem("useremail");

      if (!email) {
        console.error("No email found in localStorage");
        return;
      }

      const profilePictureUrl = `http://localhost/my-api/get_profile_picture.php?email=${email}`;
      const response = await fetch(profilePictureUrl);

      if (response.ok) {
        setUser((prevUser) => ({
          ...prevUser,
          profilePicture: profilePictureUrl,
        }));
      } else {
        console.error("No profile picture found or server error.");
      }
    } catch (error) {
      console.error("Error fetching profile picture:", error);
    } finally {
      setLoadingImage(false);
    }
  }, []);

  useEffect(() => {
    fetchProfilePicture();
  }, [fetchProfilePicture]);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await fetch(
          "http://localhost/my-api/get_user_info.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email_l }),
          }
        );
        const data = await response.json();
        if (data.success) {
          setUser({
            name: data.user.Name,
            surname: data.user.Surname,
            profilePicture: data.user.imageUser
              ? `data:image/jpeg;base64,${data.user.imageUser}`
              : null,
          });
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    fetchUserInfo();
  }, []);

  // Fetch User Data
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await fetch(
          "http://localhost/my-api/get_user_info.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email_l }),
          }
        );
        const data = await response.json();
        if (data.success) {
          setUser({ name: data.user.Name, surname: data.user.Surname });
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    fetchUserInfo();
  }, []);

  //gia na emfanizw ta categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          "http://localhost/my-api/get_categories.php"
        );
        const data = await response.json();
        if (data.success) {
          setCategories(data.categories);
        } else {
          console.error("Failed to fetch categories:", data.message);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleRentPriceChange = (equipmentId, price) => {
    setRentPrices((prev) => ({ ...prev, [equipmentId]: price }));
  };

  const fetchEquipments = async () => {
    try {
      const email = localStorage.getItem("useremail");
      if (!email) {
        console.error("No user email found in localStorage");
        return;
      }

      const body = JSON.stringify({ email });

      const response = await fetch(
        "http://localhost/my-api/get_equipments.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        }
      );

      const data = await response.json();

      if (data.success) {
        setEquipments(data.equipments);
      } else {
        console.error("Error fetching equipment:", data.message, data.debug);
      }
    } catch (error) {
      console.error("Error fetching equipment:", error);
    }
  };

  useEffect(() => {
    fetchEquipments();
  }, []);

  //gia to handle selling equipment
  const handleSelling = async (equipmentId) => {
    try {
      const email = localStorage.getItem("useremail");

      if (!email) {
        console.error("No email found in localStorage");
        setMessage("No email found. Please log in again.");
        return;
      }

      const userIdResponse = await fetch(
        "http://localhost/my-api/get_user_id.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const userIdData = await userIdResponse.json();
      console.log(userIdData);

      if (!userIdData.success || !userIdData.userId) {
        console.error("Error fetching user ID:", userIdData.message);
        setMessage("Failed to fetch user ID. Please try again.");
        return;
      }

      const userId = userIdData.userId;

      const response = await fetch("http://localhost/my-api/add_to_sale.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId, userId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessages((prev) => ({
          ...prev,
          [equipmentId]: "Item added for sale successfully!",
        }));

        setTimeout(() => {
          setSuccessMessages((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        }, 3000);
      } else {
        console.error("Error adding item for sale:", data.message);
        setMessage("Error adding item for sale: " + data.message);
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage("An error occurred while adding the item for sale.");
    }
  };

  const handleTrade = async (equipmentId) => {
    try {
      const email = localStorage.getItem("useremail");

      if (!email) {
        console.error("No email found in localStorage");
        setMessage("No email found. Please log in again.");
        return;
      }

      const userIdResponse = await fetch(
        "http://localhost/my-api/get_user_id.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const userIdData = await userIdResponse.json();
      console.log(userIdData);

      if (!userIdData.success || !userIdData.userId) {
        console.error("Error fetching user ID:", userIdData.message);
        setMessage("Failed to fetch user ID. Please try again.");
        return;
      }

      const userId = userIdData.userId;

      const response = await fetch("http://localhost/my-api/add_to_trade.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId, userId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessages((prev) => ({
          ...prev,
          [equipmentId]: "Item added for trade successfully!",
        }));

        setTimeout(() => {
          setSuccessMessages((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        }, 3000);
      } else {
        console.error("Error adding item for trade:", data.message);
        setMessage("Error adding item for trade: " + data.message);
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage("An error occurred while adding the item for trade.");
    }
  };

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  const handleAddEquipment = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", newEquipment.name);
    formData.append("serialNumber", newEquipment.serialNumber);
    formData.append("price", newEquipment.price);
    formData.append("situation", newEquipment.situation);
    formData.append("description", newEquipment.description);
    formData.append("email", email_l);
    formData.append("categoryId", newEquipment.categoryId);
    if (newEquipment.image) {
      formData.append("image", newEquipment.image);
    }

    try {
      const response = await fetch(
        "http://localhost/my-api/add_equipment.php",
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await response.json();

      if (data.success) {
        setMessage("Equipment added successfully!");

        // 🔹 Κάνουμε Re-fetch τα αντικείμενα για άμεση ενημέρωση
        fetchEquipments();

        setNewEquipment({
          name: "",
          serialNumber: "",
          price: "",
          situation: "Active",
          description: "",
          image: null,
          categoryId: "",
        });
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error("Error adding equipment:", error);
    }
  };

  const handleDeleteEquipment = async (id) => {
    try {
      const response = await fetch(
        "http://localhost/my-api/delete_equipment.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        }
      );
      const data = await response.json();
      if (data.success) {
        setEquipments((prev) =>
          prev.filter((equipment) => equipment.EquipmentID !== id)
        );
      } else {
        console.error("Failed to delete equipment:", data.message);
      }
    } catch (error) {
      console.error("Error deleting equipment:", error);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword) {
      setPasswordMessage("Please enter a new password.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost/my-api/change_password.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email_l, new_password: newPassword }),
        }
      );
      const data = await response.json();
      if (data.success) {
        setPasswordMessage("Password changed successfully!");
        setNewPassword("");
      } else {
        setPasswordMessage(data.message || "Failed to change password.");
      }
    } catch (error) {
      setPasswordMessage("Error changing password.");
      console.error("Error:", error);
    }
  };

  const handleRentToggle = async (equipmentId) => {
    if (rentInputVisible[equipmentId]) {
      const rentalPrice = rentPrices[equipmentId];
      if (!rentalPrice || rentalPrice <= 0) {
        setRentErrors((prev) => ({
          ...prev,
          [equipmentId]: "Please enter a valid rental price.",
        }));
        return;
      }

      try {
        const response = await fetch(
          "http://localhost/my-api/add_to_rent.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              equipmentId,
              rentalPrice,
              userId: localStorage.getItem("useremail"),
            }),
          }
        );

        const data = await response.json();
        if (data.success) {
          setSuccessMessages((prev) => ({
            ...prev,
            [equipmentId]: "Item added for rent successfully!",
          }));

          setTimeout(() => {
            setSuccessMessages((prev) => ({
              ...prev,
              [equipmentId]: "",
            }));
          }, 3000);
        } else {
          setRentErrors((prev) => ({
            ...prev,
            [equipmentId]: "Error , adding item for rent: " + data.message,
          }));
        }
      } catch (error) {
        console.error("Error adding item for rent:", error);
      }
    }

    setRentInputVisible((prev) => ({
      ...prev,
      [equipmentId]: !prev[equipmentId],
    }));
  };

  const [successField, setSuccessField] = useState(null);

  const handleSaveField = async (field, value) => {
    console.log("Updating field:", field, "with value:", value);
    console.log("Email:", email_l);

    try {
      const response = await fetch(
        "http://localhost/my-api/update_user_field.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email_l,
            field,
            value,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        console.log("Field updated successfully:", data.message);
        setSuccessField(field); // Θέσε το πεδίο που ενημερώθηκε
        setTimeout(() => setSuccessField(null), 3000); // Απόκρυψη του μηνύματος μετά από 3 δευτερόλεπτα
      } else {
        console.error("Failed to update field:", data.message);
      }
    } catch (error) {
      console.error("Error updating field:", error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="profile-page">
        <div className="sidebar">
          <div className="back-arrow" onClick={() => navigate("/dashboard")}>
            <FaArrowLeft />
          </div>

          <h2>Manage Account</h2>
          <button
            className={activeTab === "MyProfile" ? "active" : ""}
            onClick={() => setActiveTab("MyProfile")}
          >
            My Profile
          </button>
          <button
            className={activeTab === "AddEquipment" ? "active" : ""}
            onClick={() => setActiveTab("AddEquipment")}
          >
            Add Equipment
          </button>
          <button
            className={activeTab === "MyEquipment" ? "active" : ""}
            onClick={() => setActiveTab("MyEquipment")}
          >
            My Equipment
          </button>
        </div>
        <div className="main-content">
          {activeTab === "MyProfile" && (
            <div className="profile-section">
              <h2
                style={{
                  textAlign: "center",
                  color: "#4db8ff",
                  marginBottom: "20px",
                }}
              >
                Welcome, {user.name} !
              </h2>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                {/* Εικόνα Προφίλ */}
                <div
                  style={{
                    width: "150px",
                    height: "150px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    cursor: "pointer",
                    border: "2px solid #007acc",
                    marginBottom: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onClick={() => document.getElementById("fileInput").click()}
                >
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="Profile"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      onLoad={() => setLoadingImage(false)}
                    />
                  ) : (
                    <span>No Image</span>
                  )}
                </div>
                <input
                  id="fileInput"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleProfilePictureChange}
                />
              </div>
              {uploadMessage && (
                <p style={{ color: "green", marginBottom: "20px" }}>
                  {uploadMessage}
                </p>
              )}

              {/* Editable Fields with Save Buttons */}
              <div
                style={{
                  backgroundColor: "#2a2a2a",
                  padding: "20px",
                  borderRadius: "10px",
                  width: "100%",
                  maxWidth: "600px",
                  margin: "0 auto",
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.5)",
                }}
              >
                {[
                  { label: "Name", value: user.name, key: "name" },
                  { label: "Surname", value: user.surname, key: "surname" },
                  { label: "Email", value: user.email, key: "email" },
                  {
                    label: "Nickname",
                    value: user.nickname || "",
                    key: "nickname",
                  },
                  {
                    label: "Address",
                    value: user.address || "",
                    key: "address",
                  },
                  {
                    label: "Date of Birth",
                    value: user.dob || "",
                    key: "dob",
                    type: "date",
                  },
                ].map((field) => (
                  <div
                    key={field.key}
                    className="profile-field"
                    style={{
                      marginBottom: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                    }}
                  >
                    <label
                      style={{
                        color: "#f0f0f0",
                        width: "150px",
                        textAlign: "left",
                        marginRight: "10px",
                      }}
                    >
                      {field.label}:
                    </label>
                    <div style={{ display: "flex", gap: "10px", flex: 1 }}>
                      <input
                        type={field.type || "text"}
                        value={field.value}
                        onChange={(e) =>
                          setUser({ ...user, [field.key]: e.target.value })
                        }
                        style={{
                          padding: "10px",
                          borderRadius: "5px",
                          border: "1px solid #555",
                          backgroundColor: "#333",
                          color: "#f0f0f0",
                          flex: 1,
                        }}
                      />
                      <button
                        style={{
                          backgroundColor: "#4db8ff",
                          color: "#fff",
                          border: "none",
                          borderRadius: "5px",
                          padding: "10px 20px",
                          cursor: "pointer",
                        }}
                        onClick={() =>
                          handleSaveField(field.key, user[field.key])
                        }
                      >
                        Save
                      </button>
                      {successField === field.key && (
                        <AiOutlineCheck
                          style={{
                            color: "green",
                            fontSize: "20px",
                            marginTop: "10px",
                          }}
                        />
                      )}
                    </div>
                  </div>
                ))}

                {/* Change Password Section */}
                <div
                  className="profile-field"
                  style={{
                    marginBottom: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                  }}
                >
                  <label
                    style={{
                      color: "#f0f0f0",
                      width: "150px",
                      textAlign: "left",
                      marginRight: "10px",
                    }}
                  >
                    New Password:
                  </label>
                  <div style={{ display: "flex", gap: "10px", flex: 1 }}>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={{
                        padding: "10px",
                        borderRadius: "5px",
                        border: "1px solid #555",
                        backgroundColor: "#333",
                        color: "#f0f0f0",
                        flex: 1,
                      }}
                    />
                    <button
                      style={{
                        backgroundColor: "#4db8ff",
                        color: "#fff",
                        border: "none",
                        borderRadius: "5px",
                        padding: "10px 20px",
                        cursor: "pointer",
                      }}
                      onClick={handleChangePassword}
                    >
                      Change Password
                    </button>
                  </div>
                  {passwordMessage && (
                    <p
                      style={{
                        color: passwordMessage.includes("success")
                          ? "green"
                          : "red",
                        marginTop: "10px",
                      }}
                    >
                      {passwordMessage}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "AddEquipment" && (
            <div className="equipment-section">
              <h2>Add Equipment</h2>
              <form onSubmit={handleAddEquipment}>
                <input
                  type="text"
                  placeholder="Equipment Name"
                  value={newEquipment.name}
                  onChange={(e) =>
                    setNewEquipment({ ...newEquipment, name: e.target.value })
                  }
                  required
                />
                <input
                  type="text"
                  placeholder="Serial Number"
                  value={newEquipment.serialNumber}
                  onChange={(e) =>
                    setNewEquipment({
                      ...newEquipment,
                      serialNumber: e.target.value,
                    })
                  }
                  required
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={newEquipment.price}
                  onChange={(e) =>
                    setNewEquipment({ ...newEquipment, price: e.target.value })
                  }
                  required
                />
                <select
                  value={newEquipment.situation}
                  onChange={(e) =>
                    setNewEquipment({
                      ...newEquipment,
                      situation: e.target.value,
                    })
                  }
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Stolen">Stolen</option>
                </select>
                <textarea
                  placeholder="Description"
                  value={newEquipment.description}
                  onChange={(e) =>
                    setNewEquipment({
                      ...newEquipment,
                      description: e.target.value,
                    })
                  }
                ></textarea>

                <select
                  value={newEquipment.categoryId || ""}
                  onChange={(e) => {
                    const selectedCategory = categories.find(
                      (category) => category.CategoryID === e.target.value
                    );

                    setNewEquipment({
                      ...newEquipment,
                      categoryId: selectedCategory
                        ? selectedCategory.CategoryID
                        : "",
                    });
                  }}
                  required
                >
                  <option value="">Select a Category</option>{" "}
                  {/* Προαιρετική επιλογή */}
                  {categories
                    .filter(
                      (category, index, self) =>
                        index ===
                        self.findIndex(
                          (c) => c.CategoryID === category.CategoryID
                        )
                    )
                    .map((category) => (
                      <option
                        key={category.CategoryID}
                        value={category.CategoryID}
                      >
                        {category.CategoryName}
                      </option>
                    ))}
                </select>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setNewEquipment({
                      ...newEquipment,
                      image: e.target.files[0],
                    })
                  }
                />

                <button type="submit">Add Equipment</button>
              </form>

              {/* Εμφάνιση μηνύματος */}
              {message && (
                <p
                  className={
                    message.includes("Serial number already exists")
                      ? "message error"
                      : message.includes("Equipment added successfully!")
                      ? "message success"
                      : "message"
                  }
                >
                  {message}
                </p>
              )}
            </div>
          )}
          {activeTab === "MyEquipment" && (
            <div className="gallery">
              <h2 className="equipment-title">My Equipment</h2>

              {equipments && equipments.length > 0 ? (
                equipments.map((equipment, index) => (
                  <div className="gallery-item" key={index}>
                    <button
                      className="remove-button-top-right"
                      onClick={() =>
                        handleDeleteEquipment(equipment?.EquipmentID)
                      }
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        backgroundColor: "black",
                        color: "white",
                        border: "none",
                        borderRadius: "50%",
                        width: "30px",
                        height: "30px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        fontSize: "16px",
                      }}
                    >
                      <FaTimes />
                    </button>

                    {equipment?.Image && (
                      <img
                        src={equipment?.Image}
                        alt={equipment?.EquipmentName || "No Image"}
                        style={{
                          width: "100%",
                          height: "150px",
                          borderRadius: "12px",
                          objectFit: "cover",
                          marginBottom: "10px",
                        }}
                      />
                    )}
                    <h3>{equipment?.EquipmentName || "No Name"}</h3>
                    <p>{equipment?.Description || "No Description"}</p>
                    <p>
                      <strong>Category:</strong>{" "}
                      {equipment?.CategoryName || "Unknown"}
                    </p>
                    <p>
                      <strong>Price:</strong>{" "}
                      {equipment?.Price ? `$${equipment.Price}` : "N/A"}
                    </p>
                    <p>
                      <strong>Serial Number:</strong>{" "}
                      {equipment?.SerialNumber || "N/A"}
                    </p>
                    <p>
                      <strong>Situation:</strong>{" "}
                      <span
                        className={`situation-badge ${
                          equipment?.Situation === "Active"
                            ? "situation-active"
                            : equipment?.Situation === "Stolen"
                            ? "situation-stolen"
                            : "situation-default"
                        }`}
                      >
                        {equipment?.Situation || "Unknown"}
                      </span>
                    </p>

                    {/* Selling, Trading, Renting Options */}
                    <div className="item-options">
                      <button
                        className="option-button report-theft-button"
                        onClick={() => {
                          setSelectedSerialNumber(equipment?.SerialNumber);
                          setShowModal(true);
                        }}
                      >
                        Report Theft
                      </button>

                      <button
                        className="option-button"
                        onClick={() => handleSelling(equipment?.EquipmentID)}
                      >
                        Selling
                      </button>
                      <button
                        className="option-button"
                        onClick={() => handleTrade(equipment?.EquipmentID)}
                      >
                        Trading
                      </button>
                      <button
                        onClick={() => handleRentToggle(equipment?.EquipmentID)}
                        style={{ marginBottom: "10px" }}
                      >
                        Renting
                      </button>

                      {/* Εμφάνιση του input field αν είναι ορατό */}
                      {rentInputVisible[equipment?.EquipmentID] && (
                        <input
                          type="number"
                          placeholder="Enter rental price"
                          value={rentPrices[equipment?.EquipmentID] || ""}
                          onChange={(e) =>
                            handleRentPriceChange(
                              equipment?.EquipmentID,
                              e.target.value
                            )
                          }
                        />
                      )}

                      {successMessages[equipment?.EquipmentID] && (
                        <p
                          style={{
                            color: "green",
                            fontWeight: "bold",
                            marginTop: "10px",
                          }}
                        >
                          {successMessages[equipment?.EquipmentID]}
                        </p>
                      )}

                      {/* error message for rent */}
                      {rentErrors[equipment?.EquipmentID] && (
                        <span
                          style={{
                            color: "red",
                            fontSize: "0.9rem",
                            marginTop: "5px",
                            display: "block",
                          }}
                        >
                          {rentErrors[equipment?.EquipmentID]}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p
                  style={{
                    textAlign: "center",
                    color: "white",
                    marginTop: "20px",
                  }}
                >
                  No equipment available.
                </p>
              )}

              {/* Modal Popup */}
              {showModal && (
                <div className="modal">
                  <div className="modal-content">
                    {/* Close button */}
                    <button
                      className="close-modal"
                      onClick={() => setShowModal(false)}
                      style={{
                        position: "absolute",
                        top: "10px", // Απόσταση από την κορυφή
                        left: "200px", // Απόσταση από τη δεξιά πλευρά
                        backgroundColor: "transparent", // Διαφανές φόντο
                        border: "none", // Αφαίρεση περιγράμματος
                        fontSize: "18px", // Μέγεθος γραμματοσειράς
                        cursor: "pointer", // Στυλ δρομέα
                        color: "#333", // Χρώμα
                        zIndex: "1000", // Εξασφαλίζει ότι το κουμπί είναι μπροστά
                      }}
                    >
                      <FaTimes />
                    </button>

                    <h2 style={{ textAlign: "center" }}>Report Theft</h2>

                    <form onSubmit={handleSubmit}>
                      <textarea
                        name="incidentDescription"
                        placeholder="Incident Description"
                        rows="4"
                        value={formData.incidentDescription || ""}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: "100%",
                          padding: "10px",
                          marginBottom: "10px",
                          borderRadius: "5px",
                          border: "1px solid #ccc",
                        }}
                      ></textarea>
                      <input
                        type="text"
                        name="reportLocation"
                        placeholder="Location of Theft"
                        value={formData.reportLocation || ""}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: "100%",
                          padding: "10px",
                          marginBottom: "10px",
                          borderRadius: "5px",
                          border: "1px solid #ccc",
                        }}
                      />
                      <button
                        type="submit"
                        className="submit-button"
                        style={{
                          backgroundColor: "#4db8ff",
                          color: "#fff",
                          padding: "10px 20px",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                        }}
                      >
                        Submit Report
                      </button>
                      {message2 && (
                        <p
                          style={{
                            fontSize: "15px",
                            color: messageType2 === "success" ? "green" : "red",
                            marginTop: "10px",
                          }}
                        >
                          {message2}
                        </p>
                      )}
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
