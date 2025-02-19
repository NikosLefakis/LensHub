import React, { useRef, useEffect } from "react";
import "../styles/TrackingModal.css";
import { FaTimes } from "react-icons/fa";

const TrackingModal = ({
  isOpen,
  onClose,
  equipmentData,
  equipmentHistory,
}) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscapeKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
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

            <h3 className="tracking-header">Tracking History</h3>
            <ul className="tracking-list">
              {equipmentHistory && equipmentHistory.length > 0 ? (
                equipmentHistory.map((entry, index) => {
                  const actionDate = entry.ActionDate.split(" ")[0];
                  const returnDate = entry.ReturnDate
                    ? entry.ReturnDate.split(" ")[0]
                    : null;

                  const today = new Date().toISOString().split("T")[0];

                  return (
                    <li key={index} className="tracking-item">
                      {entry.ActionType === "Rent" ? (
                        <>
                          <strong>Rented:</strong> {actionDate} →
                          <strong> Returned:</strong>{" "}
                          {returnDate
                            ? new Date(returnDate) > new Date(today)
                              ? `Will be returned on ${returnDate}`
                              : returnDate
                            : "Ongoing rental"}
                          <br />
                          <strong>To:</strong> {entry.Recipient}
                        </>
                      ) : (
                        <>
                          <strong>{actionDate}:</strong> {entry.ActionType} to{" "}
                          <strong>{entry.Recipient}</strong>
                        </>
                      )}
                    </li>
                  );
                })
              ) : (
                <p className="no-history">No tracking history found.</p>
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
