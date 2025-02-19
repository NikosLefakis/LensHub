import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import Register from "./Register";
import { FaTimes } from "react-icons/fa";

const Login = ({ closeModal }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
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
        setLoginMessage("Login successfully!");
        setTimeout(() => {
          closeModal();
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
    setIsRegisterModalOpen(true);
  };

  const closeRegisterModal = () => {
    setIsRegisterModalOpen(false);
  };

  return (
    <>
      {isRegisterModalOpen ? (
        <Register closeModal={closeRegisterModal} />
      ) : (
        <div className="login-container">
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

          {loginMessage && (
            <p className={`login-message ${messageType}`}>{loginMessage}</p>
          )}

          <p className="register-redirect">
            Don't have an account?{" "}
            <span className="register-link" onClick={openRegisterModal}>
              Register
            </span>
          </p>
        </div>
      )}
    </>
  );
};

export default Login;
