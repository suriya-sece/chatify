import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SignInUp = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isSignUp, setIsSignUp] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password, confirmPassword } = formData;
    if (isSignUp && password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    try {
      const endpoint = isSignUp ? '/api/signup' : '/api/signin';
      const payload = isSignUp ? { username, email, password } : { email, password };
      const response = await axios.post(`http://localhost:5000${endpoint}`, payload);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        if (response.data.username) {
          localStorage.setItem('username', response.data.username);
        }
        navigate('/home');
      }
    } catch (error) {
      alert(error.response?.data?.error || "Error signing in/up");
    }
  };

  return (
    <div className="signin-up-container">
      <h2>{isSignUp ? 'Sign Up' : 'Sign In'}</h2>
      <form onSubmit={handleSubmit}>
        {isSignUp && (
          <input type='text' name='username' placeholder='Username' value={formData.username} onChange={handleInputChange} required />
        )}
        <input type='email' name='email' placeholder='Email' value={formData.email} onChange={handleInputChange} required />
        <input type='password' name='password' placeholder='Password' value={formData.password} onChange={handleInputChange} required />
        {isSignUp && (
          <input type='password' name='confirmPassword' placeholder='Confirm Password' value={formData.confirmPassword} onChange={handleInputChange} required />
        )}
        <button type='submit'>{isSignUp ? 'Sign Up' : 'Sign In'}</button>
      </form>
      <p onClick={() => setIsSignUp(!isSignUp)} className="toggle-link">
        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
      </p>
    </div>
  );
};

export default SignInUp;