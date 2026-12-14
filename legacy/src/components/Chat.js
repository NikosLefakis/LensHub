import React, { useState, useEffect } from "react";
import "../styles/Chat.css";

const Chat = ({ selectedMessage, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const chatKey = `chat-${selectedMessage?.MessageID || "default"}`;

  useEffect(() => {
    if (!selectedMessage) return;

    const savedMessages = localStorage.getItem(chatKey);

    if (savedMessages) {
      const parsedMessages = JSON.parse(savedMessages);

      // elegxei to prwto message
      const initialMessageExists = parsedMessages.some(
        (msg) => msg.id === selectedMessage.MessageID
      );

      if (!initialMessageExists) {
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

    setMessages((prev) => [...prev, newMsg]);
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
