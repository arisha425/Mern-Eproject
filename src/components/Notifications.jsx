import React, { useState, useEffect } from 'react';

function Notifications({ userData }) {
  const [reminders, setReminders] = useState([]);
  const [reminderText, setReminderText] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderType, setReminderType] = useState('workout');
  const [repeatDaily, setRepeatDaily] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Load reminders from localStorage
    const saved = localStorage.getItem(`reminders_${userData._id}`);
    if (saved) setReminders(JSON.parse(saved));

    // Load notification history
    const savedNotifs = localStorage.getItem(`notifications_${userData._id}`);
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));

    // Request browser notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [userData._id]);

  useEffect(() => {
    // Save reminders to localStorage whenever they change
    localStorage.setItem(`reminders_${userData._id}`, JSON.stringify(reminders));
  }, [reminders, userData._id]);

  useEffect(() => {
    // Check reminders every 30 seconds
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [reminders]);

  const checkReminders = () => {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    reminders.forEach(reminder => {
      if (reminder.time === currentTime && !reminder.triggered) {
        triggerNotification(reminder);
        
        if (!reminder.repeatDaily) {
          setReminders(prev => prev.map(r => 
            r.id === reminder.id ? { ...r, triggered: true } : r
          ));
        }
      }
    });

    // Reset daily reminders at midnight
    if (currentTime === '00:00') {
      setReminders(prev => prev.map(r => 
        r.repeatDaily ? { ...r, triggered: false } : r
      ));
    }
  };

  const triggerNotification = (reminder) => {
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`Fitness Reminder: ${reminder.text}`, {
        body: `It's time for your ${reminder.type}!`,
        icon: '🏋️'
      });
    }

    // Add to notification history
    const newNotif = {
      id: Date.now(),
      text: reminder.text,
      type: reminder.type,
      time: new Date().toLocaleString(),
      read: false
    };
    const updatedNotifs = [newNotif, ...notifications].slice(0, 50);
    setNotifications(updatedNotifs);
    localStorage.setItem(`notifications_${userData._id}`, JSON.stringify(updatedNotifs));
  };

  const addReminder = (e) => {
    e.preventDefault();
    if (!reminderText || !reminderTime) return alert("Please fill in all fields!");

    const newReminder = {
      id: Date.now(),
      text: reminderText,
      time: reminderTime,
      type: reminderType,
      repeatDaily,
      triggered: false,
      createdAt: new Date().toISOString()
    };

    setReminders([...reminders, newReminder]);
    setReminderText('');
    setReminderTime('');
    setRepeatDaily(false);
  };

  const deleteReminder = (id) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  const markAsRead = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    localStorage.setItem(`notifications_${userData._id}`, JSON.stringify(updated));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem(`notifications_${userData._id}`, JSON.stringify([]));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const typeConfig = {
    workout: { icon: '', color: '#38bdf8', label: 'Workout' },
    meal: { icon: '', color: '#4ade80', label: 'Meal Time' },
    goal: { icon: '', color: '#f59e0b', label: 'Goal Check' },
    progress: { icon: '', color: '#8b5cf6', label: 'Progress Log' }
  };

  const inputStyle = { 
    padding: '10px 14px', backgroundColor: '#0f172a', border: '1px solid #334155', 
    borderRadius: '8px', color: '#f8fafc', fontSize: '14px', width: '100%', 
    boxSizing: 'border-box', outline: 'none' 
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', width: '100%' }}>
      
      {/* LEFT: REMINDERS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Create Reminder Form */}
        <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
          <h3 style={{ margin: '0 0 18px', color: '#38bdf8', fontSize: '17px' }}> Set Reminder</h3>
          
          <form onSubmit={addReminder} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="text" placeholder="Reminder text (e.g. Chest Day Workout)" value={reminderText} onChange={(e) => setReminderText(e.target.value)} style={inputStyle} required />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Time</label>
                <input type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} style={inputStyle} required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Type</label>
                <select value={reminderType} onChange={(e) => setReminderType(e.target.value)} style={inputStyle}>
                  <option value="workout"> Workout</option>
                  <option value="meal"> Meal Time</option>
                  <option value="goal"> Goal Check</option>
                  <option value="progress">Progress Log</option>
                </select>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '13px', cursor: 'pointer' }}>
              <input type="checkbox" checked={repeatDaily} onChange={(e) => setRepeatDaily(e.target.checked)} style={{ accentColor: '#38bdf8' }} />
              Repeat daily
            </label>

            <button type="submit" style={{ 
              backgroundColor: '#38bdf8', color: '#0f172a', padding: '12px', border: 'none', 
              borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' 
            }}>
              + Add Reminder
            </button>
          </form>
        </div>

        {/* Active Reminders List */}
        <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
          <h4 style={{ margin: '0 0 14px', color: '#f8fafc', fontSize: '15px' }}> Active Reminders ({reminders.length})</h4>
          
          {reminders.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>No reminders set yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {reminders.map(reminder => {
                const config = typeConfig[reminder.type];
                return (
                  <div key={reminder.id} style={{ 
                    backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    borderLeft: `3px solid ${config.color}`
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '20px' }}>{config.icon}</span>
                      <div>
                        <p style={{ margin: 0, color: '#f8fafc', fontSize: '14px', fontWeight: '500' }}>{reminder.text}</p>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                          <span style={{ color: config.color, fontSize: '12px', fontWeight: '600' }}>{reminder.time}</span>
                          <span style={{ color: '#64748b', fontSize: '12px' }}>{config.label}</span>
                          {reminder.repeatDaily && <span style={{ color: '#f59e0b', fontSize: '11px' }}>🔁 Daily</span>}
                        </div>
                      </div>
                    </div>
                    <button onClick={() => deleteReminder(reminder.id)} style={{ 
                      background: 'none', border: '1px solid #ef4444', color: '#ef4444', 
                      padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' 
                    }}>Remove</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: NOTIFICATION HISTORY */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '17px' }}>🔔 Notifications</h3>
              {unreadCount > 0 && (
                <span style={{ 
                  backgroundColor: '#ef4444', color: '#fff', padding: '2px 8px', 
                  borderRadius: '20px', fontSize: '12px', fontWeight: '700' 
                }}>{unreadCount}</span>
              )}
            </div>
            {notifications.length > 0 && (
              <button onClick={clearAllNotifications} style={{ 
                background: 'none', border: '1px solid #475569', color: '#94a3b8', 
                padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' 
              }}>Clear All</button>
            )}
          </div>

          {/* Sample Activity Notifications */}
          <div style={{ marginBottom: '16px' }}>
            <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Activity</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              <div style={{ backgroundColor: '#0f172a', padding: '12px 14px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>👋</span>
                <div>
                  <p style={{ margin: 0, color: '#f8fafc', fontSize: '13px' }}>Welcome, {userData.name}!</p>
                  <span style={{ color: '#94a3b8', fontSize: '11px' }}>Keep crushing your fitness goals</span>
                </div>
              </div>
              <div style={{ backgroundColor: '#0f172a', padding: '12px 14px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>🎯</span>
                <div>
                  <p style={{ margin: 0, color: '#f8fafc', fontSize: '13px' }}>Goal: {userData.fitnessGoal || 'Not set'}</p>
                  <span style={{ color: '#94a3b8', fontSize: '11px' }}>Stay consistent to achieve your goal</span>
                </div>
              </div>
            </div>
          </div>

          {/* Triggered Notifications */}
          {notifications.length > 0 && (
            <div>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Reminder History</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                {notifications.map(notif => {
                  const config = typeConfig[notif.type] || typeConfig.workout;
                  return (
                    <div key={notif.id} onClick={() => markAsRead(notif.id)} style={{ 
                      backgroundColor: notif.read ? '#0f172a' : '#162032', 
                      padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                      borderLeft: `3px solid ${notif.read ? '#334155' : config.color}`,
                      transition: 'all 0.2s ease'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '16px' }}>{config.icon}</span>
                          <p style={{ margin: 0, color: '#f8fafc', fontSize: '13px', fontWeight: notif.read ? '400' : '600' }}>
                            {notif.text}
                          </p>
                        </div>
                        {!notif.read && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#38bdf8' }}></div>}
                      </div>
                      <span style={{ color: '#64748b', fontSize: '11px', marginLeft: '28px' }}>{notif.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {notifications.length === 0 && (
            <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
              <p style={{ fontSize: '30px', marginBottom: '8px' }}>🔕</p>
              <p style={{ fontSize: '14px' }}>No notifications yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notifications;
