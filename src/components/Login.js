import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import Register from "./Register";
import { FaTimes } from "react-icons/fa";

const Login = ({ onLogin, closeModal }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false); // Διαχείριση modal εγγραφής
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginData = {
      email,
      password,
    };

    try {
      const response = await fetch("http://localhost/my-api/login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const result = await response.json();

      if (result.success) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("useremail", email);
        setMessageType("success");
        setLoginMessage("Login successful!");
        setTimeout(() => {
          closeModal(); // Κλείσιμο modal
          navigate("/dashboard");
        }, 1000);
      } else {
        setMessageType("error");
        setLoginMessage(result.message || "Invalid email or password.");
      }
    } catch (error) {
      console.error("Error:", error);
      setMessageType("error");
      setLoginMessage("Failed to log in. Please try again later.");
    }
  };

  const openRegisterModal = () => {
    setIsRegisterModalOpen(true); // Άνοιγμα modal εγγραφής
  };

  const closeRegisterModal = () => {
    setIsRegisterModalOpen(false); // Κλείσιμο modal εγγραφής
  };

  return (
    <>
      {isRegisterModalOpen ? (
        <Register closeModal={closeRegisterModal} />
      ) : (
        <div className="login-container">
          {/* Close Button */}
          <button className="close-button2" onClick={closeModal}>
            <FaTimes />
          </button>
          <h1>Login</h1>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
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
            <button type="submit" className="login-button">
              Login
            </button>
          </form>

          {/* Εμφάνιση μηνύματος */}
          {loginMessage && (
            <p className={`login-message ${messageType}`}>{loginMessage}</p>
          )}

          <p className="register-redirect">
            Don't have an account?{" "}
            <span
              className="register-link"
              onClick={openRegisterModal} // Άνοιγμα modal εγγραφής
            >
              Register
            </span>
          </p>
        </div>
      )}
    </>
  );
};

export default Login;
