import React, { useState } from 'react';
import axios from 'axios';

function ProfileEditor({ userData, setUserData, setMessage, onClose }) {
  const [formData, setFormData] = useState({
    name: userData.name || '',
    age: userData.age || '',
    gender: userData.gender || 'Male',
    weight: userData.weight || '',
    height: userData.height || '',
    fitnessGoal: userData.fitnessGoal || 'Weight Loss'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.put('http://localhost:3000/api/auth/profile', {
        email: userData.email,
        ...formData
      });
      setMessage(res.data.message);
      setUserData(res.data.user);
      onClose();
    } catch (err) {
      setMessage(err.response?.data?.message || "Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { 
    width: '100%', padding: '12px 14px', backgroundColor: '#0f172a', 
    border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', 
    fontSize: '14px', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s ease'
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000
    }}>
      <div style={{
        backgroundColor: '#1e293b', padding: '32px', borderRadius: '20px',
        border: '1px solid #334155', width: '100%', maxWidth: '480px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)', animation: 'fadeIn 0.3s ease'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ margin: 0, color: '#38bdf8', fontSize: '20px' }}>✏️ Edit Profile</h3>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: '#94a3b8', fontSize: '24px',
            cursor: 'pointer', padding: '4px', lineHeight: 1
          }}>×</button>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} style={inputStyle} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Age</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} style={inputStyle} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} style={inputStyle}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Weight (kg)</label>
              <input type="number" name="weight" step="0.1" value={formData.weight} onChange={handleChange} style={inputStyle} required />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Height (cm)</label>
              <input type="number" name="height" step="0.1" value={formData.height} onChange={handleChange} style={inputStyle} required />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Fitness Goal</label>
            <select name="fitnessGoal" value={formData.fitnessGoal} onChange={handleChange} style={inputStyle}>
              <option value="Weight Loss">Weight Loss</option>
              <option value="Muscle Gain">Muscle Gain</option>
              <option value="Stay Fit">Stay Fit</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" disabled={loading} style={{
              flex: 1, backgroundColor: '#4ade80', color: '#0f172a', padding: '12px',
              border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '15px'
            }}>
              {loading ? 'Saving...' : '✅ Save Changes'}
            </button>
            <button type="button" onClick={onClose} style={{
              padding: '12px 20px', backgroundColor: 'transparent', color: '#94a3b8',
              border: '1px solid #475569', borderRadius: '10px', cursor: 'pointer', fontWeight: '600'
            }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileEditor;
