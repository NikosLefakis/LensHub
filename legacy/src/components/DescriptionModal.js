import React, { useEffect, useRef } from "react";
import { FaTimes, FaSave, FaPencilAlt } from "react-icons/fa";
import "../styles/DescriptionModal.css";

const DescriptionModal = ({
  isOpen,
  onClose,
  selectedEquipment,
  editedDescription,
  setEditedDescription,
  isEditing,
  setIsEditing,
  handleSaveDescription,
  updateMessage,
}) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !selectedEquipment) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" ref={modalRef}>
        <button
          className="close-modal"
          onClick={onClose}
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

        <h2>{selectedEquipment.EquipmentName}</h2>

        {isEditing ? (
          <>
            <textarea
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
              rows="4"
              className="modal-textarea"
            />
            <button className="save-button" onClick={handleSaveDescription}>
              <FaSave /> Save
            </button>
          </>
        ) : (
          <>
            <p>
              <strong>Description:</strong>{" "}
              {selectedEquipment.Description || "No Description"}
            </p>
            <button className="edit-button" onClick={() => setIsEditing(true)}>
              <FaPencilAlt /> Edit
            </button>
          </>
        )}

        {updateMessage && <p className="update-message">{updateMessage}</p>}
      </div>
    </div>
  );
};

export default DescriptionModal;
