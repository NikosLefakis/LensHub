import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Register.css";
import { FaTimes } from "react-icons/fa";

const Register = ({ closeModal }) => {
  
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [emailValid, setEmailValid] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordValid, setPasswordValid] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setEmailMessage("");
      setPasswordMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [emailMessage, passwordMessage]);

  const validateEmail = (email) => {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailPattern.test(email)) {
      setEmailMessage("⚠️ Please enter a valid email ");
      setEmailValid(false);
    } else {
      setEmailMessage("✅ Valid email! ");
      setEmailValid(true);
    }
  };

  const validatePassword = (password) => {
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordPattern.test(password)) {
      setPasswordMessage(
        "⚠️ Password must have at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character."
      );
      setPasswordValid(false);
    } else {
      setPasswordMessage("✅ Strong password!");
      setPasswordValid(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!passwordValid || !emailValid) {
      setErrorMessage(" Please correct the errors before submitting.");
      return;
    }

    const userData = { name, surname, email, password };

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
        setSuccessMessage("✅ Successfully registered! Please log in.");
        setTimeout(() => {
          closeModal();
          navigate("/");
        }, 2000);
      } else {
        setSuccessMessage("");
        setErrorMessage(
          result.message === "Email already exists"
            ? "This email is already registered. Please use a different email."
            : "Failed to register. Please try again."
        );
      }
    } catch (error) {
      console.error("Error:", error);
      setErrorMessage(" Failed to register. Please try again.");
      setSuccessMessage("");
    }
  };

  return (
    <div className="register-container">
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
            onChange={(e) => {
              setEmail(e.target.value);
              validateEmail(e.target.value);
            }}
            required
          />
          {emailMessage && (
            <span className={`message ${emailValid ? "valid" : "invalid"}`}>
              {emailMessage}
            </span>
          )}
        </div>
        <div className="form-group">
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              validatePassword(e.target.value);
            }}
            required
          />
          {passwordMessage && (
            <span className={`message ${passwordValid ? "valid" : "invalid"}`}>
              {passwordMessage}
            </span>
          )}
        </div>
        <button type="submit" className="register-button">
          Register
        </button>
      </form>
      {errorMessage && <div className="error-message">{errorMessage}</div>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}
    </div>
  );
};

export default Register;
