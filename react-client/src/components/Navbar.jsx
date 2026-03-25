import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';

export default function Navbar() {
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  return (
    <div className="navbar">
      <h2>FeedSync</h2>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/feedback">Give Feedback</Link>
        <a href="/admin">📊 Admin Dashboard</a>
        <button onClick={toggleTheme}>
          {isDarkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
    </div>
  );
}
