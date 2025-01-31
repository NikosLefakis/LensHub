import React, { useState } from "react";

const EquipmentTracking = () => {
  const [serialNumber, setSerialNumber] = useState("");
  const [trackingData, setTrackingData] = useState(null);
  const [error, setError] = useState("");

  const fetchTrackingData = async () => {
    if (!serialNumber.trim()) {
      setError("Please enter a Serial Number.");
      return;
    }
    setError("");

    try {
      const response = await fetch(
        `http://localhost/my-api/track_equipment.php?serial=${serialNumber}`
      );
      const data = await response.json();

      if (data.success) {
        setTrackingData(data.history);
      } else {
        setTrackingData(null);
        setError(data.message);
      }
    } catch (error) {
      setError("Network error, please try again.");
    }
  };

  return (
    <div className="tracking-container">
      <h2>Equipment Tracking</h2>
      <input
        type="text"
        placeholder="Enter Serial Number"
        value={serialNumber}
        onChange={(e) => setSerialNumber(e.target.value)}
      />
      <button onClick={fetchTrackingData}>Track Equipment</button>

      {error && <p className="error-message">{error}</p>}

      {trackingData ? (
        <div className="tracking-results">
          <h3>Results for {serialNumber}</h3>
          <table>
            <thead>
              <tr>
                <th>Equipment Name</th>
                <th>Current Status</th>
                <th>Owner</th>
                <th>Incident Description</th>
                <th>Last Change</th>
              </tr>
            </thead>
            <tbody>
              {trackingData.map((item, index) => (
                <tr key={index}>
                  <td>{item.EquipmentName}</td>
                  <td
                    style={{
                      color: item.Situation === "Stolen" ? "red" : "green",
                    }}
                  >
                    {item.Situation}
                  </td>
                  <td>{item.Owner}</td>
                  <td>{item.IncidentDescription || "No incidents reported"}</td>
                  <td>{new Date(item.ChangeDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No results found.</p>
      )}
    </div>
  );
};

export default EquipmentTracking;
