import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import SignInUp from './signin-up';
import Home from './home';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/signin-up" element={<SignInUp />} />
          <Route path="/home" element={<Home />} />
          <Route path="/" element={<Navigate to="/signin-up" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
