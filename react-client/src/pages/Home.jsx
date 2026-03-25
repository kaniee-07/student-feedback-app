import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Home() {
  const [recentFeedbacks, setRecentFeedbacks] = useState([]);

  useEffect(() => {
    const baseUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
    axios.get(`${baseUrl}/api/feedback?limit=3`).then(res => {
      setRecentFeedbacks(res.data);
    }).catch(err => console.error('Error fetching home data:', err));
  }, []);

  return (
    <div className="container" style={{ textAlign: 'center', padding: '100px 20px' }}>
      <div className="hero">
        <h1>Empower Learning with <span className="hero-highlight">Your Feedback</span></h1>
        <p>Share your experience, rate your courses, and help us improve the quality of education.</p>
        <Link to="/feedback" className="btn" style={{ padding: '15px 30px', fontSize: '1.2em' }}>Submit Feedback Now ✨</Link>
      </div>
    </div>
  );
}
