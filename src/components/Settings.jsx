import React, { useState, useEffect } from 'react';

function Settings({ userData }) {
  const [theme, setTheme] = useState('dark');
  const [units, setUnits] = useState({ weight: 'kg', height: 'cm', measurement: 'inches' });
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [reminderSound, setReminderSound] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem(`settings_${userData._id}`);
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setTheme(parsed.theme || 'dark');
      setUnits(parsed.units || { weight: 'kg', height: 'cm', measurement: 'inches' });
      setNotifEnabled(parsed.notifEnabled !== false);
      setReminderSound(parsed.reminderSound !== false);
    }
  }, [userData._id]);

  const saveSettings = () => {
    const settings = { theme, units, notifEnabled, reminderSound };
    localStorage.setItem(`settings_${userData._id}`, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputStyle = { 
    padding: '10px 14px', backgroundColor: '#0f172a', border: '1px solid #334155', 
    borderRadius: '8px', color: '#f8fafc', fontSize: '14px', width: '100%', 
    boxSizing: 'border-box', outline: 'none' 
  };

  const sectionStyle = { 
    backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', 
    border: '1px solid #334155' 
  };

  const toggleStyle = (active) => ({
    width: '48px', height: '26px', borderRadius: '13px', border: 'none', cursor: 'pointer',
    backgroundColor: active ? '#38bdf8' : '#475569', position: 'relative',
    transition: 'background-color 0.3s ease'
  });

  const toggleDotStyle = (active) => ({
    position: 'absolute', top: '3px', width: '20px', height: '20px',
    borderRadius: '50%', backgroundColor: '#fff', transition: 'left 0.3s ease',
    left: active ? '25px' : '3px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', maxWidth: '700px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ margin: '0 0 6px', color: '#f8fafc', fontSize: '22px' }}>⚙️ Settings & Preferences</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Customize your fitness tracker experience</p>
      </div>

      {/* Theme Settings */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 16px', color: '#38bdf8', fontSize: '16px' }}> Theme Preferences</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {[
            { key: 'dark', label: 'Dark Mode', desc: 'Easy on the eyes', icon: '', bg: '#0f172a', border: '#334155' },
            { key: 'light', label: 'Light Mode', desc: 'Classic bright theme', icon: '', bg: '#e2e8f0', border: '#cbd5e1' }
          ].map(t => (
            <div key={t.key} onClick={() => setTheme(t.key)} style={{
              backgroundColor: theme === t.key ? '#0f172a' : '#1e293b',
              padding: '18px', borderRadius: '12px', cursor: 'pointer',
              border: `2px solid ${theme === t.key ? '#38bdf8' : '#334155'}`,
              transition: 'all 0.2s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '24px' }}>{t.icon}</span>
                <div>
                  <p style={{ margin: 0, color: '#f8fafc', fontWeight: '600', fontSize: '14px' }}>{t.label}</p>
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>{t.desc}</span>
                </div>
              </div>
              {theme === t.key && (
                <div style={{ marginTop: '10px', textAlign: 'right' }}>
                  <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '600' }}>✓ Active</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Unit Preferences */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 16px', color: '#38bdf8', fontSize: '16px' }}> Units of Measurement</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Weight Unit</label>
            <select value={units.weight} onChange={(e) => setUnits({...units, weight: e.target.value})} style={inputStyle}>
              <option value="kg">Kilograms (kg)</option>
              <option value="lbs">Pounds (lbs)</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Height Unit</label>
            <select value={units.height} onChange={(e) => setUnits({...units, height: e.target.value})} style={inputStyle}>
              <option value="cm">Centimeters (cm)</option>
              <option value="ft">Feet & Inches (ft)</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Body Measurements</label>
            <select value={units.measurement} onChange={(e) => setUnits({...units, measurement: e.target.value})} style={inputStyle}>
              <option value="inches">Inches (in)</option>
              <option value="cm">Centimeters (cm)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 16px', color: '#38bdf8', fontSize: '16px' }}> Notification Preferences</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #334155' }}>
            <div>
              <p style={{ margin: 0, color: '#f8fafc', fontSize: '14px', fontWeight: '500' }}>Push Notifications</p>
              <span style={{ color: '#94a3b8', fontSize: '12px' }}>Receive browser notifications for reminders</span>
            </div>
            <button onClick={() => setNotifEnabled(!notifEnabled)} style={toggleStyle(notifEnabled)}>
              <div style={toggleDotStyle(notifEnabled)}></div>
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
            <div>
              <p style={{ margin: 0, color: '#f8fafc', fontSize: '14px', fontWeight: '500' }}>Reminder Sound</p>
              <span style={{ color: '#94a3b8', fontSize: '12px' }}>Play a sound when reminders trigger</span>
            </div>
            <button onClick={() => setReminderSound(!reminderSound)} style={toggleStyle(reminderSound)}>
              <div style={toggleDotStyle(reminderSound)}></div>
            </button>
          </div>
        </div>
      </div>

      {/* Account Info */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 16px', color: '#38bdf8', fontSize: '16px' }}> Account Information</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #334155' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>Email</span>
            <span style={{ color: '#f8fafc', fontSize: '14px', fontWeight: '500' }}>{userData.email}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #334155' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>User ID</span>
            <span style={{ color: '#f8fafc', fontSize: '13px', fontFamily: 'monospace' }}>{userData._id}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
            <span style={{ color: '#94a3b8', fontSize: '14px' }}>Member Since</span>
            <span style={{ color: '#f8fafc', fontSize: '14px' }}>
              {userData.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <button onClick={saveSettings} style={{
        backgroundColor: saved ? '#4ade80' : '#38bdf8', color: '#0f172a', padding: '14px',
        border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '16px',
        transition: 'all 0.3s ease', boxShadow: '0 4px 14px rgba(56, 189, 248, 0.2)'
      }}>
        {saved ? '✅ Settings Saved!' : ' Save All Settings'}
      </button>
    </div>
  );
}

export default Settings;
