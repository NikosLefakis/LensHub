import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Register.css";
import { FaTimes } from "react-icons/fa"; // Εισαγωγή του εικονιδίου

const Register = ({ closeModal }) => {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userData = {
      name,
      surname,
      email,
      password,
    };

    try {
      const response = await fetch("http://localhost/my-api/register.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (result.success) {
        setErrorMessage("");
        setSuccessMessage("Successfully registered! Please log in.");
        setTimeout(() => {
          closeModal(); // Κλείσιμο modal
          navigate("/"); // Μετάβαση στη σελίδα login
        }, 2000);
      } else {
        setSuccessMessage("");
        if (result.message === "Email already exists") {
          setErrorMessage(
            "This email is already registered. Please use a different email."
          );
        } else {
          setErrorMessage("Failed to register. Please try again.");
        }
      }
    } catch (error) {
      console.error("Error:", error);
      setErrorMessage("Failed to register. Please try again.");
      setSuccessMessage("");
    }
  };

  return (
    <div className="register-container">
      {/* Close Button */}
      <button className="close-button2" onClick={closeModal}>
        <FaTimes />
      </button>
      <h1>Register</h1>
      <form onSubmit={handleSubmit} className="register-form">
        <div className="form-group">
          <label>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Surname:</label>
          <input
            type="text"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {errorMessage && (
            <span className="error-message">{errorMessage}</span>
          )}
        </div>
        <div className="form-group">
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="register-button">
          Register
        </button>
      </form>
      {successMessage && (
        <div className="success-message">
          <span>{successMessage}</span>
        </div>
      )}
    </div>
  );
};

export default Register;
