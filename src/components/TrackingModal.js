import React, { useRef, useEffect } from "react";
import "../styles/TrackingModal.css";
import { FaTimes } from "react-icons/fa";

const TrackingModal = ({ isOpen, onClose, equipmentData }) => {
  const modalRef = useRef(null);

  // Κλείσιμο modal όταν γίνεται click εκτός
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose(); // Κλείσιμο modal αν έγινε click εκτός του
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" ref={modalRef}>
        <h2>Equipment Tracking</h2>

        {equipmentData ? (
          <>
            <p>
              <strong>Serial Number:</strong> {equipmentData.SerialNumber}
            </p>
            <p>
              <strong>Name:</strong> {equipmentData.EquipmentName}
            </p>
            <p>
              <strong>Current Situation:</strong>{" "}
              <span
                style={{
                  fontWeight: "bold",
                  color: equipmentData.Situation === "Stolen" ? "red" : "green",
                }}
              >
                {equipmentData.Situation}
              </span>
            </p>
            <p>
              <strong>Owner:</strong> {equipmentData.Owner}
            </p>

            {/* Εμφάνιση incident info μόνο αν το situation είναι "Stolen" */}
            {equipmentData.Situation === "Stolen" && (
              <>
                {equipmentData.IncidentDescription && (
                  <p>
                    <strong>Incident:</strong>{" "}
                    {equipmentData.IncidentDescription}
                  </p>
                )}
                {equipmentData.ReportLocation && (
                  <p>
                    <strong>Last Reported Location:</strong>{" "}
                    {equipmentData.ReportLocation}
                  </p>
                )}
              </>
            )}

            <h3>Tracking History</h3>
            <ul>
              {equipmentData.history && equipmentData.history.length > 0 ? (
                equipmentData.history.map((entry, index) => (
                  <li key={index}>
                    <strong>{entry.ChangeDate}:</strong>{" "}
                    {entry.PreviousSituation}
                  </li>
                ))
              ) : (
                <p>No tracking history found.</p>
              )}
            </ul>
          </>
        ) : (
          <p>Equipment not found.</p>
        )}

        <button className="close-button2" onClick={onClose}>
          <FaTimes />
        </button>
      </div>
    </div>
  );
};

export default TrackingModal;
