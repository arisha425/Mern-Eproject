import React, { useState } from 'react';
import axios from 'axios';

function Login({ setView, setUserData, setMessage }) {
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/auth/login', loginData);
      
      setMessage(res.data.message);
      
      // Data check karke set karna taake dashboard khul sake
      if (res.data.user) {
        setUserData(res.data.user);
      } else {
        setUserData(res.data);
      }
      
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // Modern input reusable styles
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
    transition: 'all 0.2s ease',
  };

  return (
    <div style={{
      backgroundColor: '#1e293b',
      color: '#f8fafc',
      padding: '40px 30px',
      borderRadius: '20px',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
      marginTop: '20px',
      border: '1px solid #334155',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      
      {/* TITLE HEAD */}
      <h2 style={{ 
        textAlign: 'center', 
        margin: '0 0 8px 0', 
        fontSize: '26px', 
        fontWeight: '600',
        color: '#38bdf8' 
      }}>
        Welcome Back! 
      </h2>
      <p style={{ 
        textAlign: 'center', 
        color: '#94a3b8', 
        margin: '0 0 30px 0', 
        fontSize: '14px' 
      }}>
        Login in to your fitness dashboard
      </p>

      {/* LOGIN FORM */}
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        
        <div>
          <input 
            type="email" 
            name="email" 
            placeholder="Enter your Email" 
            onChange={handleLoginChange} 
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
            placeholder="Enter your Password" 
            onChange={handleLoginChange} 
            style={inputStyle} 
            required 
            onFocus={(e) => e.target.style.borderColor = '#38bdf8'}
            onBlur={(e) => e.target.style.borderColor = '#334155'}
          />
        </div>

        {/* NEON BLUE BUTTON */}
        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            backgroundColor: '#38bdf8', 
            color: '#0f172a', 
            padding: '14px', 
            border: 'none', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            borderRadius: '8px', 
            fontWeight: '600',
            fontSize: '16px',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(56, 189, 248, 0.2)',
            marginTop: '8px'
          }}
          onMouseOver={(e) => { if(!loading) e.target.style.backgroundColor = '#0284c7'; }}
          onMouseOut={(e) => { if(!loading) e.target.style.backgroundColor = '#38bdf8'; }}
        >
          {loading ? 'Logging In...' : 'Sign In To Account'}
        </button>
      </form>

      <hr style={{ border: 'none', height: '1px', backgroundColor: '#334155', margin: '30px 0' }} />

      {/* SCREEN TOGGLE LINK */}
      <p style={{ textAlign: 'center', margin: '0', fontSize: '14px', color: '#94a3b8' }}>
        Don't have an account?{' '}
        <span 
          style={{ 
            color: '#38bdf8', 
            cursor: 'pointer', 
            fontWeight: '600',
            textDecoration: 'underline'
          }} 
          onClick={() => setView('register')}
        >
          Create new account
        </span>
      </p>
    </div>
  );
}

export default Login;