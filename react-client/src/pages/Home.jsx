import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="container">
      <div className="hero">
        <h1>Empower Learning with <span className="hero-highlight">Your Feedback</span></h1>
        <p>Share your experience, rate your courses, and help us improve the quality of education. Your voice matters.</p>
        <Link to="/feedback" className="hero-btn">Submit Feedback Now ✨</Link>
      </div>
    </div>
  );
}
