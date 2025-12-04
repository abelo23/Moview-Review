// src/App.jsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Movies from './components/Movies';
import Login from './components/Login';
import Register from './components/Register';
import axios from 'axios';
import { API_URL } from '../utils/constants';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLoginSuccess = (userData) => {
    console.log('Login Successful:', userData);
    setIsAuthenticated(true);
  };

  const handleRegister = async (username, email, password) => {
    try {
      console.log('Attempting registration with:', { username, email, password });
      const response = await axios.post(`${API_URL}/auth/register`, { username, email, password });
      console.log(response)
      if (response.status === 201) {
        alert('Registration successful!');
        return response.data;
      } else {
        throw new Error('Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error.message || error);
      throw error;
    }
  };

  return (
    <Router>
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-center">Movie Review Website</h1>
        {isAuthenticated && <button
          onClick={() => {
            localStorage.removeItem('token');
            setIsAuthenticated(false);
          }}
          className="ml-4 px-4 py-2 bg-red-500 text-white rounded"
          >Logout</button>}
        <Routes>
          {/* ✅ ADD THIS MOVIES ROUTE */}
          <Route path="/movies" element={isAuthenticated ? <Movies /> : <Navigate to="/login" />} />
          
          <Route path="/" element={isAuthenticated ? <Movies /> : <Navigate to="/login" />} />
          <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/register" element={<Register onRegister={handleRegister} />} />        </Routes>
      </div>
    </Router>
  );
};

export default App;