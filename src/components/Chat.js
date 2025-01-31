import React, { useState, useEffect } from "react";
import "../styles/Chat.css";

const Chat = ({ selectedMessage, onClose }) => {
  const [messages, setMessages] = useState([]); // Όλα τα μηνύματα
  const [newMessage, setNewMessage] = useState(""); // Το μήνυμα που πληκτρολογείται

  // Key για αποθήκευση μηνυμάτων στο localStorage
  const chatKey = `chat-${selectedMessage?.MessageID || "default"}`;

  useEffect(() => {
    if (!selectedMessage) return;

    // Φόρτωσε αποθηκευμένα μηνύματα από το localStorage
    const savedMessages = localStorage.getItem(chatKey);

    if (savedMessages) {
      const parsedMessages = JSON.parse(savedMessages);

      // Έλεγχος αν το πρώτο μήνυμα υπάρχει ήδη
      const initialMessageExists = parsedMessages.some(
        (msg) => msg.id === selectedMessage.MessageID
      );

      if (!initialMessageExists) {
        // Αν το πρώτο μήνυμα δεν υπάρχει, το προσθέτουμε
        const initialMessage = {
          id: selectedMessage.MessageID,
          sender: selectedMessage.SenderName,
          text: selectedMessage.MessageText,
          timestamp: selectedMessage.Timestamp,
          isUser: false,
        };
        setMessages([initialMessage, ...parsedMessages]);
      } else {
        setMessages(parsedMessages);
      }
    } else {
      // Αν δεν υπάρχουν αποθηκευμένα μηνύματα, προσθήκη του πρώτου μηνύματος
      setMessages([
        {
          id: selectedMessage.MessageID,
          sender: selectedMessage.SenderName,
          text: selectedMessage.MessageText,
          timestamp: selectedMessage.Timestamp,
          isUser: false,
        },
      ]);
    }
  }, [selectedMessage, chatKey]);

  useEffect(() => {
    // Αποθήκευση μηνυμάτων στο localStorage όταν αλλάζουν
    if (messages.length > 0) {
      localStorage.setItem(chatKey, JSON.stringify(messages));
    }
  }, [messages, chatKey]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: "You",
      text: newMessage,
      timestamp: new Date().toISOString(),
      isUser: true,
    };

    setMessages((prev) => [...prev, newMsg]); // Προσθήκη νέου μηνύματος
    setNewMessage("");
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>Chat with {selectedMessage?.SenderName || "Unknown"}</h3>
        <button onClick={onClose} className="close-chat-button">
          X
        </button>
      </div>
      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message ${
              msg.isUser ? "user-message" : "sender-message"
            }`}
          >
            <p className="message-text">{msg.text}</p>
            <span className="message-timestamp">
              {new Date(msg.timestamp).toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button onClick={handleSendMessage}>Send</button>
      </div>
    </div>
  );
};

export default Chat;
