import React from "react";
import Navbar from "./Navbar";
import "../styles/Policy.css";

const PrivacyPolicy = () => {
  return (
    <>
      <Navbar />
      <div className="info-container">
        <h1 id="header">Privacy Policy</h1>
        <p className="info-text">
          Welcome to <strong>LensHub</strong>. Your privacy is important to us.
          This Privacy Policy explains how we collect, use, and protect your
          personal data.
        </p>

        <h2>1. Information We Collect</h2>
        <p className="info-text">
          We may collect personal information such as your name, email address,
          and payment details.
        </p>

        <h2>2. How We Use Your Information</h2>
        <p className="info-text">
          We use your information to improve our platform and provide a better
          experience.
        </p>

        <h2>3. Contact Us</h2>
        <p className="info-text">
          If you have any questions, contact us at{" "}
          <strong>support@lenshub.com</strong>.
        </p>
      </div>
    </>
  );
};

export default PrivacyPolicy;
