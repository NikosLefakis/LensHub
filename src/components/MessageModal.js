import React, { useState, useEffect } from "react";
import "../styles/MessageModal.css";

const MessageModal = ({ isOpen, onClose, item }) => {
  const [message, setMessage] = useState("");
  const [senderID, setSenderID] = useState(null);
  const [feedback, setFeedback] = useState(""); // Κατάσταση για μηνύματα
  const [feedbackType, setFeedbackType] = useState(""); // Κατάσταση για τον τύπο του μηνύματος

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const fetchUserID = async () => {
      try {
        const email = localStorage.getItem("useremail");
        if (!email) {
          setFeedbackType("error");
          setFeedback("User email is missing. Please log in.");
          hideFeedbackAfterTimeout();
          return;
        }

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
          setSenderID(data.userId);
        } else {
          setFeedbackType("error");
          setFeedback(data.message || "Failed to fetch user ID.");
          hideFeedbackAfterTimeout();
        }
      } catch (error) {
        console.error("Error fetching user ID:", error);
        setFeedbackType("error");
        setFeedback("An error occurred while fetching user ID.");
        hideFeedbackAfterTimeout();
      }
    };

    fetchUserID();
  }, []);

  const hideFeedbackAfterTimeout = (callback) => {
    setTimeout(() => {
      setFeedback(""); // Καθαρισμός μηνύματος
      setFeedbackType(""); // Καθαρισμός τύπου μηνύματος
      if (callback) callback(); // Κλήση callback αν παρέχεται (π.χ. για να κλείσει το modal)
    }, 2000);
  };

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!message.trim()) {
      setFeedbackType("error");
      setFeedback("Message cannot be empty!");
      hideFeedbackAfterTimeout();
      return;
    }

    if (!senderID) {
      setFeedbackType("error");
      setFeedback("Unable to send the message. User ID is missing.");
      hideFeedbackAfterTimeout();
      return;
    }

    try {
      const receiverResponse = await fetch(
        "http://localhost/my-api/get_user_id_by_username.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: item.UserName }),
        }
      );

      const receiverData = await receiverResponse.json();

      if (!receiverData.success) {
        setFeedbackType("error");
        setFeedback("Failed to find the receiver: " + receiverData.message);
        hideFeedbackAfterTimeout();
        return;
      }

      const receiverID = receiverData.userId;

      // Αποστολή του μηνύματος με το ItemType
      const response = await fetch("http://localhost/my-api/save_message.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          SenderID: senderID,
          ReceiverID: receiverID,
          EquipmentID: item.EquipmentID,
          MessageText: message,
          ItemType: item.ItemType, // Προσθήκη του ItemType
        }),
      });

      const data = await response.json();

      if (data.success) {
        setFeedbackType("success");
        setFeedback("Message sent successfully!");
        setMessage(""); // Καθαρισμός του πεδίου μηνύματος
        hideFeedbackAfterTimeout(onClose); // Κλείνει το modal μετά από 2 δευτερόλεπτα
      } else {
        setFeedbackType("error");
        setFeedback("Failed to send the message: " + data.message);
        hideFeedbackAfterTimeout();
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setFeedbackType("error");
      setFeedback("An error occurred while sending the message.");
      hideFeedbackAfterTimeout();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Send a message about {item.EquipmentName}</h2>
        {feedback && (
          <p className={`feedback-message ${feedbackType}`}>{feedback}</p>
        )}
        <textarea
          placeholder="Write your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div className="modal-actions">
          <button onClick={onClose} className="cancel-button">
            Cancel
          </button>
          <button onClick={handleSend} className="send-button">
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
