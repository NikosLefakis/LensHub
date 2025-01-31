import React, { useState } from "react";
import Navbar from "./Navbar"; // Import του Navbar
import "../styles/Contact.css";

const Contact = () => {
  const [formData2, setFormData2] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" ή "error"

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData2({ ...formData2, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost/my-api/contact.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData2),
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Your message has been sent successfully!");
        setMessageType("success");
        setFormData2({
          name: "",
          email: "",
          message: "",
        });
      } else {
        setMessage("Failed to send your message. Please try again.");
        setMessageType("error");
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
      setMessageType("error");
      console.error(error);
    }

    // Εξαφανίζει το μήνυμα μετά από 2 δευτερόλεπτα
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 2000);
  };

  return (
    <>
      {/* Προσθήκη Navbar */}

      {/* Περιεχόμενο της σελίδας */}
      <div className="contact-container">
        <Navbar />
       

        <form onSubmit={handleSubmit}>
          <h1 id="headerr">Contact Us</h1>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData2.name}
            onChange={handleChange}
            required
          />
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData2.email}
            onChange={handleChange}
            required
          />
          <label>Message</label>
          <textarea
            name="message"
            value={formData2.message}
            onChange={handleChange}
            required
          ></textarea>
          <button type="submit">Send Message</button>
          {/* Εμφάνιση μηνύματος */}
          {message && (
            <p
              className={`response-message ${
                messageType === "success" ? "success" : "error"
              }`}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </>
  );
};

export default Contact;
