import React, { useState } from 'react';
import axios from 'axios';

function Register({ setView, setMessage }) {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', age: '', gender: 'Male', weight: '', height: '', fitnessGoal: 'Weight Loss'
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/auth/register', formData);
      setMessage(res.data.message);
      setView('login'); // Success ke baad smooth transition ke sath login screen par bhej do
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  // Common input/select styles taake code bar-bar repeat na ho aur clean lage
  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#f8fafc',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s ease',
  };

  return (
    <div style={{
      backgroundColor: '#1e293b',
      color: '#f8fafc',
      padding: '35px 30px',
      borderRadius: '20px',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
      marginTop: '20px',
      border: '1px solid #334155',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      
      {/* HEADER */}
      <h2 style={{ 
        textAlign: 'center', 
        margin: '0 0 8px 0', 
        fontSize: '26px', 
        fontWeight: '600',
        color: '#38bdf8' 
      }}>
        Join Fitness Tracker
      </h2>
      <p style={{ 
        textAlign: 'center', 
        color: '#94a3b8', 
        margin: '0 0 25px 0', 
        fontSize: '14px' 
      }}>
        Create your account and start your fitness journey
      </p>

      {/* FORM */}
      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <div>
          <input 
            type="text" 
            name="name" 
            placeholder="Full Name" 
            onChange={handleInputChange} 
            style={inputStyle} 
            required 
            onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
            onBlur={(e) => e.target.style.borderColor = '#334155'}
          />
        </div>

        <div>
          <input 
            type="email" 
            name="email" 
            placeholder="Email Address" 
            onChange={handleInputChange} 
            style={inputStyle} 
            required 
            onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
            onBlur={(e) => e.target.style.borderColor = '#334155'}
          />
        </div>

        <div>
          <input 
            type="password" 
            name="password" 
            placeholder="Strong Password" 
            onChange={handleInputChange} 
            style={inputStyle} 
            required 
            onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
            onBlur={(e) => e.target.style.borderColor = '#334155'}
          />
        </div>

        {/* AGE & GENDER IN ONE ROW */}
        <div style={{ display: 'flex', gap: '15px' }}>
          <div style={{ flex: 1 }}>
            <input 
              type="number" 
              name="age" 
              placeholder="Age" 
              onChange={handleInputChange} 
              style={inputStyle} 
              required 
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = '#334155'}
            />
          </div>
          <div style={{ flex: 1 }}>
            <select 
              name="gender" 
              onChange={handleInputChange} 
              style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = '#334155'}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>

        {/* WEIGHT & HEIGHT IN ONE ROW */}
        <div style={{ display: 'flex', gap: '15px' }}>
          <div style={{ flex: 1 }}>
            <input 
              type="number" 
              name="weight" 
              placeholder="Weight (kg)" 
              onChange={handleInputChange} 
              style={inputStyle} 
              required 
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = '#334155'}
            />
          </div>
          <div style={{ flex: 1 }}>
            <input 
              type="number" 
              name="height" 
              placeholder="Height (cm)" 
              onChange={handleInputChange} 
              style={inputStyle} 
              required 
              onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
              onBlur={(e) => e.target.style.borderColor = '#334155'}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontWeight: '500' }}>Select Your Goal</label>
          <select 
            name="fitnessGoal" 
            onChange={handleInputChange} 
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
            onBlur={(e) => e.target.style.borderColor = '#334155'}
          >
            <option value="Weight Loss">Weight Loss </option>
            <option value="Muscle Gain">Muscle Gain </option>
            <option value="Stay Fit">Stay Fit </option>
          </select>
        </div>

        {/* MODERN REGISTER BUTTON */}
        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            backgroundColor: '#4ade80', 
            color: '#0f172a', 
            padding: '14px', 
            border: 'none', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            borderRadius: '8px', 
            fontWeight: '600',
            fontSize: '16px',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(74, 222, 128, 0.2)',
            marginTop: '10px'
          }}
          onMouseOver={(e) => { if(!loading) e.target.style.backgroundColor = '#22c55e'; }}
          onMouseOut={(e) => { if(!loading) e.target.style.backgroundColor = '#4ade80'; }}
        >
          {loading ? 'Account Ban Raha Hai...' : 'Create Free Account'}
        </button>
      </form>

      <hr style={{ border: 'none', height: '1px', backgroundColor: '#334155', margin: '25px 0' }} />

      {/* FOOTER SWITCH LINK */}
      <p style={{ textAlign: 'center', margin: '0', fontSize: '14px', color: '#94a3b8' }}>
        Already have an account?{' '}
        <span 
          style={{ 
            color: '#38bdf8', 
            cursor: 'pointer', 
            fontWeight: '600',
            textDecoration: 'underline'
          }} 
          onClick={() => setView('login')}
        >
          login
        </span>
      </p>
    </div>
  );
}

export default Register;