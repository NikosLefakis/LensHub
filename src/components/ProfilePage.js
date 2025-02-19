import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProfilePage.css";
import { FaArrowLeft } from "react-icons/fa";
import Navbar from "./Navbar";
import { AiOutlineCheck } from "react-icons/ai";
import { FaTimes, FaEdit } from "react-icons/fa";
import DescriptionModal from "./DescriptionModal";
import EquipmentImagesCarousel from "./EquipmentImagesCarousel";

const email_l = localStorage.getItem("useremail");

const ProfilePage = () => {
  
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [successMessages, setSuccessMessages] = useState({});
  const [rentErrors, setRentErrors] = useState({});
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [, setLoadingImage] = useState(true);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedSerialNumber, setSelectedSerialNumber] = useState(null);
  const [message2, setMessage2] = useState("");
  const [messageType2, setMessageType2] = useState("");
  const [tradeInputVisible, setTradeInputVisible] = useState({});
  const [tradeDescriptions, setTradeDescriptions] = useState({});
  const [tradeErrors, setTradeErrors] = useState({});

  const [passwordMessage, setPasswordMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [rentPrices, setRentPrices] = useState({});
  const [rentInputVisible, setRentInputVisible] = useState({});
  const [uploadMessage, setUploadMessage] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const [sellingInputVisible, setSellingInputVisible] = useState({});
  const [sellingPrices, setSellingPrices] = useState({});
  const [sellingErrors, setSellingErrors] = useState({});
  const [sellingComments, setSellingComments] = useState({});
  const [rentingComments, setRentingComments] = useState({});
  const [successField, setSuccessField] = useState(null);
  const [editingField, setEditingField] = useState(null);
  const [editingEquipment, setEditingEquipment] = useState({});

  const [selectedEquipmentId, setSelectedEquipmentId] = useState(null);
  const [actionType, setActionType] = useState("");
  const [actionDate, setActionDate] = useState("");
  const [recipient, setRecipient] = useState("");

  const [trackingSuccessMessage, setTrackingSuccessMessage] = useState("");
  const [returnDate, setReturnDate] = useState("");

  const rentInputRef = useRef(null);
  const tradeInputRef = useRef(null);
  const sellingInputRef = useRef(null);
  const modalRef = useRef(null);
  const inputRef = useRef(null);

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
      return null;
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
        return result.userId;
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

    const userId = await fetchUserId();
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
          userId,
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

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "MyProfile"
  );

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
    images: [],
    categoryId: "",
  });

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
            profilePicture: null,
          });
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    fetchUserInfo();
  }, []);

  const [nickname, setNickname] = useState("");

  useEffect(() => {
    const fetchNickname = async () => {
      try {
        const email = localStorage.getItem("useremail");
        if (!email) return;

        const response = await fetch(
          "http://localhost/my-api/get_user_nickname.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          }
        );

        const data = await response.json();
        if (data.success) {
          setNickname(data.nickname);
        }
      } catch (error) {
        console.error("Error fetching nickname:", error);
      }
    };

    fetchNickname();

    const interval = setInterval(() => {
      fetchNickname();
    }, 3000);

    return () => clearInterval(interval);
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

  const fetchEquipments = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchEquipments();
  }, [fetchEquipments]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleSellingToggle = async (equipmentId, initialPrice) => {
    const isCurrentlyVisible = sellingInputVisible[equipmentId];

    if (isCurrentlyVisible) {
      const sellingPrice = sellingPrices[equipmentId] || initialPrice;
      const comment = sellingComments[equipmentId] || "";

      try {
        const response = await fetch(
          "http://localhost/my-api/add_to_sale.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              equipmentId,
              sellingPrice,
              comment,
              userId: localStorage.getItem("useremail"),
            }),
          }
        );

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

          setSellingInputVisible((prev) => ({
            ...prev,
            [equipmentId]: false,
          }));

          setSellingErrors((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        } else {
          setSellingErrors((prev) => ({
            ...prev,
            [equipmentId]: data.message || "Error adding item for sale.",
          }));

          setTimeout(() => {
            setSellingErrors((prev) => ({
              ...prev,
              [equipmentId]: "",
            }));
          }, 2000);
        }
      } catch (error) {
        setSellingErrors((prev) => ({
          ...prev,
          [equipmentId]: "Unexpected error occurred.",
        }));

        setTimeout(() => {
          setSellingErrors((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        }, 2000);
      }
    } else {
      setSellingInputVisible((prev) => ({
        ...prev,
        [equipmentId]: true,
      }));

      setSellingErrors((prev) => ({
        ...prev,
        [equipmentId]: "",
      }));
    }
  };

  const handleSellingPriceChange = (equipmentId, value) => {
    setSellingPrices((prev) => ({
      ...prev,
      [equipmentId]: value,
    }));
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

    if (newEquipment.images && newEquipment.images.length > 0) {
      newEquipment.images.forEach((image) => {
        formData.append("images[]", image);
      });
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

        fetchEquipments();

        setNewEquipment({
          name: "",
          serialNumber: "",
          price: "",
          situation: "Active",
          description: "",
          images: [],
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
    const isCurrentlyVisible = rentInputVisible[equipmentId];

    if (isCurrentlyVisible) {
      const rentalPrice = rentPrices[equipmentId];
      const rentalComment = rentingComments[equipmentId] || "";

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
              rentalComment,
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

          setRentInputVisible((prev) => ({
            ...prev,
            [equipmentId]: false,
          }));

          setRentErrors((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        } else {
          if (data.message === "This item is already listed for rent") {
            setRentErrors((prev) => ({
              ...prev,
              [equipmentId]: "This item is already listed for rent.",
            }));
          } else {
            console.error("Error adding item for rent:", data.message);
          }
        }
      } catch (error) {
        console.error("Error adding item for rent:", error);
      }
    } else {
      setRentInputVisible((prev) => ({
        ...prev,
        [equipmentId]: true,
      }));

      setRentErrors((prev) => ({
        ...prev,
        [equipmentId]: "",
      }));
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sellingInputRef.current &&
        !sellingInputRef.current.contains(event.target)
      ) {
        setSellingInputVisible((prev) => ({}));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        tradeInputRef.current &&
        !tradeInputRef.current.contains(event.target)
      ) {
        setTradeInputVisible({});
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        rentInputRef.current &&
        !rentInputRef.current.contains(event.target)
      ) {
        setRentInputVisible({});
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleTradeToggle = async (equipmentId) => {
    const isCurrentlyVisible = tradeInputVisible[equipmentId];

    if (isCurrentlyVisible) {
      const tradeDescription = tradeDescriptions[equipmentId] || "";

      try {
        const response = await fetch(
          "http://localhost/my-api/add_to_trade.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              equipmentId,
              comment: tradeDescription,
              userId: localStorage.getItem("useremail"),
            }),
          }
        );

        const text = await response.text();
        try {
          const data = JSON.parse(text);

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

            setTradeInputVisible((prev) => ({
              ...prev,
              [equipmentId]: false,
            }));

            setTradeDescriptions((prev) => ({
              ...prev,
              [equipmentId]: "",
            }));

            setTradeErrors((prev) => ({
              ...prev,
              [equipmentId]: "",
            }));
            setTimeout(() => {
              setTradeErrors((prev) => ({
                ...prev,
                [equipmentId]: "",
              }));
            }, 2000);
          } else {
            setTradeErrors((prev) => ({
              ...prev,
              [equipmentId]: data.message,
            }));
          }
        } catch (jsonError) {
          console.error("Invalid JSON response:", text);
        }
      } catch (error) {
        console.error("Error adding item for trade:", error);
        setTradeErrors((prev) => ({
          ...prev,
          [equipmentId]: "Unexpected error: " + error.message,
        }));
      }
    } else {
      setTradeInputVisible((prev) => ({
        ...prev,
        [equipmentId]: true,
      }));

      setTradeErrors((prev) => ({
        ...prev,
        [equipmentId]: "",
      }));
    }
  };

  const handleTradeDescriptionChange = (equipmentId, value) => {
    setTradeDescriptions((prev) => ({
      ...prev,
      [equipmentId]: value,
    }));
  };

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
        setSuccessField(field);
        setTimeout(() => setSuccessField(null), 3000);
      } else {
        console.error("Failed to update field:", data.message);
      }
    } catch (error) {
      console.error("Error updating field:", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setShowDescriptionModal(false);
        setShowHistoryModal(false);
      }
    };

    if (showDescriptionModal || showHistoryModal) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDescriptionModal, showHistoryModal]);

  const handleViewDescription = (equipment) => {
    setSelectedEquipment(equipment);
    setEditedDescription(equipment.Description || "No Description");
    setIsEditing(false);
    setShowDescriptionModal(true);
  };

  const handleSaveDescription = async () => {
    if (!selectedEquipment) return;

    try {
      const response = await fetch(
        "http://localhost/my-api/update_description.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            equipmentId: selectedEquipment.EquipmentID,
            newDescription: editedDescription,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setUpdateMessage("Description updated successfully!");

        setEquipments((prevEquipments) =>
          prevEquipments.map((eq) =>
            eq.EquipmentID === selectedEquipment.EquipmentID
              ? { ...eq, Description: editedDescription }
              : eq
          )
        );

        setIsEditing(false);

        setTimeout(() => {
          setUpdateMessage("");
        }, 2000);
      } else {
        setUpdateMessage("Error updating description.");
      }
    } catch (error) {
      console.error("Error updating description:", error);
      setUpdateMessage("An error occurred while updating.");
    }
  };

  const handleEditField = (equipmentId, field, value) => {
    setEditingEquipment((prev) => ({
      ...prev,
      [equipmentId]: {
        ...prev[equipmentId],
        [field]: value,
      },
    }));
  };

  const handleSaveEquipment = useCallback(
    async (equipmentId) => {
      const updatedData = editingEquipment[equipmentId];
      if (!updatedData) return;

      try {
        const response = await fetch(
          "http://localhost/my-api/update_equipment_fields.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              equipmentId,
              newName: updatedData.EquipmentName,
              newPrice: updatedData.Price,
              newSituation: updatedData.Situation,
            }),
          }
        );

        const data = await response.json();
        if (data.success) {
          setEditingEquipment((prev) => {
            const updatedState = { ...prev };
            delete updatedState[equipmentId];
            return updatedState;
          });
          setEditingField(null);
          fetchEquipments();
        } else {
          alert("Error updating equipment: " + data.message);
        }
      } catch (error) {
        console.error("Error updating equipment:", error);
      }
    },
    [editingEquipment, fetchEquipments]
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (inputRef.current && !inputRef.current.contains(event.target)) {
        if (editingField) {
          handleSaveEquipment(editingField.split("-")[1]);
          setEditingField(null);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [editingField, handleSaveEquipment]);

  const handleUndoSelling = async (equipmentId) => {
    try {
      const response = await fetch("http://localhost/my-api/undo_selling.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessages((prev) => ({
          ...prev,
          [equipmentId]: "Selling action undone!",
        }));

        setTimeout(() => {
          setSuccessMessages((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        }, 3000);
      } else {
        console.error("Error undoing selling:", data.message);
      }
    } catch (error) {
      console.error("Error undoing selling:", error);
    }
  };

  const handleUndoTrading = async (equipmentId) => {
    try {
      const response = await fetch("http://localhost/my-api/undo_trading.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessages((prev) => ({
          ...prev,
          [equipmentId]: "Trading action undone!",
        }));

        setTimeout(() => {
          setSuccessMessages((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        }, 3000);
      } else {
        console.error("Error undoing trade:", data.message);
      }
    } catch (error) {
      console.error("Error undoing trade:", error);
    }
  };

  const handleUndoRenting = async (equipmentId) => {
    try {
      const response = await fetch("http://localhost/my-api/undo_renting.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessages((prev) => ({
          ...prev,
          [equipmentId]: "Renting action undone!",
        }));

        setTimeout(() => {
          setSuccessMessages((prev) => ({
            ...prev,
            [equipmentId]: "",
          }));
        }, 3000);
      } else {
        console.error("Error undoing rent:", data.message);
      }
    } catch (error) {
      console.error("Error undoing rent:", error);
    }
  };

  const openTrackingModal = (equipmentId) => {
    setSelectedEquipmentId(equipmentId);
    setShowHistoryModal(true);
  };

  const handleSubmitTracking = async () => {
    if (!actionType || !actionDate || !recipient) {
      setTrackingSuccessMessage("⚠️ Please fill in all required fields.");
      return;
    }

    const requestData = {
      equipmentId: selectedEquipmentId,
      actionType,
      actionDate,
      recipient,
    };

    if (actionType === "Rent" && returnDate) {
      requestData.returnDate = returnDate;
    }

    try {
      const response = await fetch(
        "http://localhost/my-api/add_tracking_entry.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestData),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setTrackingSuccessMessage("✅ Tracking history updated successfully!");

        setActionType("");
        setActionDate("");
        setReturnDate("");
        setRecipient("");

        setTimeout(() => {
          setTrackingSuccessMessage("");
          setShowHistoryModal(false);
        }, 3000);
      } else {
        setTrackingSuccessMessage(
          `❌ Error: ${data.message || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Error updating tracking history:", error);
      setTrackingSuccessMessage(
        "❌ An unexpected error occurred. Please try again."
      );
    }

    setTimeout(() => setTrackingSuccessMessage(""), 3000);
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
                Welcome,{" "}
                <span style={{ color: "lightblue" }}>
                  {nickname || user?.name || "Guest"}
                </span>
                !
              </h2>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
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

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  {/* Input για επιλογή εικόνων */}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) =>
                      setNewEquipment((prev) => ({
                        ...prev,
                        images: prev.images
                          ? [...prev.images, ...e.target.files]
                          : [...e.target.files],
                      }))
                    }
                    style={{
                      padding: "10px",
                      borderRadius: "5px",
                      border: "1px solid #555",
                      backgroundColor: "#333",
                      color: "#f0f0f0",
                      cursor: "pointer",
                    }}
                  />

                  {/* display image */}
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      marginTop: "10px",
                    }}
                  >
                    {newEquipment.images &&
                      newEquipment.images.map((image, index) => (
                        <div
                          key={index}
                          style={{
                            position: "relative",
                            width: "100px",
                            height: "100px",
                            borderRadius: "10px",
                            overflow: "hidden",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                            transition: "transform 0.2s",
                          }}
                        >
                          <img
                            src={URL.createObjectURL(image)}
                            alt={`Preview ${index}`}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              borderRadius: "10px",
                            }}
                          />
                          {/* remove button */}
                          <button
                            onClick={() =>
                              setNewEquipment((prev) => ({
                                ...prev,
                                images: prev.images.filter(
                                  (_, i) => i !== index
                                ),
                              }))
                            }
                            style={{
                              position: "absolute",
                              top: "5px",
                              right: "5px",
                              background: "rgba(255, 0, 0, 0.8)",
                              color: "white",
                              border: "none",
                              borderRadius: "50%",
                              width: "22px",
                              height: "22px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: "bold",
                              boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <br></br>
                <button type="submit">Add Equipment</button>
              </form>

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
                    {/* Delete Equipment Button */}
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

                    <EquipmentImagesCarousel
                      images={equipment.Images}
                      name={equipment.EquipmentName}
                    />

                    {/* Editable Name */}
                    <div className="editable-field">
                      {editingField === `name-${equipment.EquipmentID}` ? (
                        <div className="input-with-icon" ref={inputRef}>
                          <input
                            type="text"
                            value={
                              editingEquipment[equipment.EquipmentID]
                                ?.EquipmentName ?? equipment.EquipmentName
                            }
                            onChange={(e) =>
                              handleEditField(
                                equipment.EquipmentID,
                                "EquipmentName",
                                e.target.value
                              )
                            }
                            className="editable-input"
                          />
                          <p>
                            <strong>Name:</strong>{" "}
                            {equipment?.EquipmentName || "No Name"}{" "}
                            <FaEdit
                              className="edit-icon-button"
                              onClick={() =>
                                setEditingField(`name-${equipment.EquipmentID}`)
                              }
                            />
                          </p>
                        </div>
                      ) : (
                        <p>
                          <strong>Name:</strong>{" "}
                          {equipment?.EquipmentName || "No Name"}{" "}
                          <FaEdit
                            className="edit-icon-button"
                            onClick={() =>
                              setEditingField(`name-${equipment.EquipmentID}`)
                            }
                          />
                        </p>
                      )}
                    </div>

                    <p>
                      <strong>Serial Number:</strong>{" "}
                      {equipment?.SerialNumber || " "}{" "}
                    </p>

                    {/* Category */}
                    <p>
                      <strong>Category:</strong>{" "}
                      {equipment?.CategoryName || "Unknown"}
                    </p>

                    {/* Editable Price */}
                    <div className="editable-field">
                      {editingField === `price-${equipment.EquipmentID}` ? (
                        <div className="input-with-icon" ref={inputRef}>
                          <input
                            type="number"
                            value={
                              editingEquipment[equipment.EquipmentID]?.Price ??
                              equipment.Price
                            }
                            onChange={(e) =>
                              handleEditField(
                                equipment.EquipmentID,
                                "Price",
                                e.target.value
                              )
                            }
                            className="editable-input"
                          />
                          <p>
                            <strong>Price:</strong>{" "}
                            {equipment?.Price ? `$${equipment.Price}` : "N/A"}{" "}
                            <FaEdit
                              className="edit-icon-button"
                              onClick={() =>
                                setEditingField(
                                  `price-${equipment.EquipmentID}`
                                )
                              }
                            />
                          </p>
                        </div>
                      ) : (
                        <p>
                          <strong>Price:</strong>{" "}
                          {equipment?.Price ? `$${equipment.Price}` : "N/A"}{" "}
                          <FaEdit
                            className="edit-icon-button"
                            onClick={() =>
                              setEditingField(`price-${equipment.EquipmentID}`)
                            }
                          />
                        </p>
                      )}
                    </div>

                    {/* Editable Situation */}
                    <div className="editable-field">
                      {editingField === `situation-${equipment.EquipmentID}` ? (
                        <div className="input-with-icon" ref={inputRef}>
                          <select
                            value={
                              editingEquipment[equipment.EquipmentID]
                                ?.Situation ?? equipment.Situation
                            }
                            onChange={(e) =>
                              handleEditField(
                                equipment.EquipmentID,
                                "Situation",
                                e.target.value
                              )
                            }
                            className="editable-input"
                          >
                            <option value="Active">Active</option>
                            <option value="Stolen">Stolen</option>
                          </select>
                        </div>
                      ) : (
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
                          </span>{" "}
                          <FaEdit
                            className="edit-icon-button"
                            onClick={() =>
                              setEditingField(
                                `situation-${equipment.EquipmentID}`
                              )
                            }
                          />
                        </p>
                      )}
                    </div>

                    {/* Button to View Description */}
                    <button
                      className="option-button"
                      onClick={() => handleViewDescription(equipment)}
                    >
                      View Description
                    </button>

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

                      <div className="item-options">
                        {/* Selling | Undo */}
                        <div className="option-group">
                          <button
                            className="option-button"
                            onClick={() =>
                              handleSellingToggle(
                                equipment?.EquipmentID,
                                equipment?.Price
                              )
                            }
                          >
                            Selling
                          </button>
                          <button
                            className="undo-button"
                            onClick={() =>
                              handleUndoSelling(equipment?.EquipmentID)
                            }
                          >
                            Undo
                          </button>
                        </div>

                        {sellingInputVisible[equipment?.EquipmentID] && (
                          <div
                            ref={sellingInputRef}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="number"
                              placeholder="Enter selling price (optional)"
                              value={
                                sellingPrices[equipment?.EquipmentID] || ""
                              }
                              onChange={(e) =>
                                handleSellingPriceChange(
                                  equipment?.EquipmentID,
                                  e.target.value
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleSellingToggle(
                                    equipment?.EquipmentID,
                                    equipment?.Price
                                  );
                                }
                              }}
                            />
                            <input
                              type="text"
                              placeholder="Add a comment (optional)"
                              value={
                                sellingComments[equipment?.EquipmentID] || ""
                              }
                              onChange={(e) =>
                                setSellingComments((prev) => ({
                                  ...prev,
                                  [equipment?.EquipmentID]: e.target.value,
                                }))
                              }
                            />
                            {sellingErrors[equipment?.EquipmentID] && (
                              <p
                                style={{
                                  color: "red",
                                  fontSize: "0.9rem",
                                  marginTop: "5px",
                                }}
                              >
                                {sellingErrors[equipment?.EquipmentID]}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Trading | Undo */}
                        <div className="option-group">
                          <button
                            className="option-button"
                            onClick={() =>
                              handleTradeToggle(equipment?.EquipmentID)
                            }
                          >
                            Trading
                          </button>
                          <button
                            className="undo-button"
                            onClick={() =>
                              handleUndoTrading(equipment?.EquipmentID)
                            }
                          >
                            Undo
                          </button>
                        </div>

                        {tradeInputVisible[equipment?.EquipmentID] && (
                          <div
                            ref={tradeInputRef}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="text"
                              placeholder="Enter trade details (optional)"
                              value={
                                tradeDescriptions[equipment?.EquipmentID] || ""
                              }
                              onChange={(e) =>
                                handleTradeDescriptionChange(
                                  equipment?.EquipmentID,
                                  e.target.value
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleTradeToggle(equipment?.EquipmentID);
                                }
                              }}
                            />
                            {tradeErrors[equipment?.EquipmentID] && (
                              <p
                                style={{
                                  color: "red",
                                  fontSize: "0.9rem",
                                  marginTop: "5px",
                                }}
                              >
                                {tradeErrors[equipment?.EquipmentID]}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Renting | Undo */}
                        <div className="option-group">
                          <button
                            className="option-button"
                            onClick={() =>
                              handleRentToggle(equipment?.EquipmentID)
                            }
                          >
                            Renting
                          </button>
                          <button
                            className="undo-button"
                            onClick={() =>
                              handleUndoRenting(equipment?.EquipmentID)
                            }
                          >
                            Undo
                          </button>
                        </div>
                      </div>

                      {rentInputVisible[equipment?.EquipmentID] && (
                        <div
                          ref={rentInputRef}
                          onClick={(e) => e.stopPropagation()}
                        >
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
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleRentToggle(equipment?.EquipmentID);
                              }
                            }}
                          />
                          <input
                            type="text"
                            placeholder="Add a comment (optional)"
                            value={
                              rentingComments[equipment?.EquipmentID] || ""
                            }
                            onChange={(e) =>
                              setRentingComments((prev) => ({
                                ...prev,
                                [equipment?.EquipmentID]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleRentToggle(equipment?.EquipmentID);
                              }
                            }}
                          />
                        </div>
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

                      <button
                        className="update-history-button"
                        onClick={() => openTrackingModal(equipment.EquipmentID)}
                      >
                        Update History
                      </button>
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

              {showHistoryModal && (
                <div className="modal">
                  <div className="modal-content" ref={modalRef}>
                    <h2>Update Tracking History</h2>

                    <label>Action Type</label>
                    <select
                      value={actionType}
                      onChange={(e) => setActionType(e.target.value)}
                    >
                      <option value="">Select an action</option>
                      <option value="Sale">Sale</option>
                      <option value="Rent">Rent</option>
                      <option value="Trade">Trade</option>
                    </select>

                    <p style={{ fontWeight: "bold", marginTop: "10px" }}>
                      {" "}
                      Date
                    </p>
                    <input
                      type="date"
                      value={actionDate}
                      onChange={(e) => setActionDate(e.target.value)}
                    />

                    {actionType === "Rent" && (
                      <div className="rent-dates">
                        <p style={{ fontWeight: "bold", marginTop: "10px" }}>
                          Rent End Date
                        </p>
                        <input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                        />
                      </div>
                    )}

                    <label>Recipient</label>
                    <input
                      type="text"
                      placeholder="Enter recipient's name"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                    />

                    {trackingSuccessMessage && (
                      <p
                        style={{
                          marginTop: "10px",
                          color: trackingSuccessMessage.includes("successfully")
                            ? "green"
                            : "red",
                          fontWeight: "bold",
                        }}
                      >
                        {trackingSuccessMessage}
                      </p>
                    )}

                    <button
                      className="submit-button"
                      onClick={handleSubmitTracking}
                    >
                      Save
                    </button>
                    <button
                      className="close-modal"
                      onClick={() => setShowHistoryModal(false)}
                      style={{
                        position: "absolute",
                        top: "10px",
                        left: "200px",
                        backgroundColor: "transparent",
                        border: "none",
                        fontSize: "18px",
                        cursor: "pointer",
                        color: "#333",
                        zIndex: "1000",
                      }}
                    >
                      <FaTimes />
                    </button>
                  </div>
                </div>
              )}

              {/* Modal for description */}
              <DescriptionModal
                isOpen={showDescriptionModal}
                onClose={() => setShowDescriptionModal(false)}
                selectedEquipment={selectedEquipment}
                editedDescription={editedDescription}
                setEditedDescription={setEditedDescription}
                isEditing={isEditing}
                setIsEditing={setIsEditing}
                handleSaveDescription={handleSaveDescription}
                updateMessage={updateMessage}
              />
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
                        top: "10px",
                        left: "200px",
                        backgroundColor: "transparent",
                        border: "none",
                        fontSize: "18px",
                        cursor: "pointer",
                        color: "#333",
                        zIndex: "1000",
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
