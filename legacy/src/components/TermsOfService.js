import React from "react";
import Navbar from "./Navbar";
import "../styles/Policy.css";

const TermsOfService = () => {
  return (
    <>
      <Navbar />
      <div className="info-container">
        <h1 id="header">Terms of Service</h1>
        <p className="info-text">
          By using <strong>LensHub</strong>, you agree to the following terms
          and conditions.
        </p>

        <h2>1. Introduction</h2>
        <p className="info-text">
          By accessing LensHub, you agree to comply with these terms.
        </p>

        <h2>2. Use of Our Services</h2>
        <p className="info-text">
          You agree to use our platform responsibly and follow applicable laws.
        </p>

        <h2>3. Contact Us</h2>
        <p className="info-text">
          For any questions, email us at <strong>support@lenshub.com</strong>.
        </p>
      </div>
    </>
  );
};

export default TermsOfService;
