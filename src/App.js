import React from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import ProfilePage from "./components/ProfilePage";
import Footer from "./components/Footer";
import Contact from "./components/Contact";
import Chat from "./components/Chat";
import Navbar from "./components/Navbar";
import PrivacyPolicy from "./components/PrivacyPolicy";  
import TermsOfService from "./components/TermsOfService"; 

const App = () => {
  return (
    <div className="App" style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Router>
        <Navbar />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />  {/* ✅ Διαδρομή Privacy Policy */}
            <Route path="/terms-of-service" element={<TermsOfService />} /> {/* ✅ Διαδρομή Terms of Service */}
          </Routes>
        </div>
        <Footer />
      </Router>
    </div>
  );
};

export default App;
