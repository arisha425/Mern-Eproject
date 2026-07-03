import React, { useState, useEffect } from 'react';
import axios from 'axios';
import WorkoutTracker from './WorkoutTracker';
import NutritionTracker from './NutritionTracker';
import ProgressTracker from './ProgressTracker';
import Analytics from './Analytics';
import SearchFilter from './SearchFilter';
import ProfileEditor from './ProfileEditor';
import Notifications from './Notifications';
import Settings from './Settings';
import Reports from './Reports';

function Dashboard({ userData, setUserData, setMessage }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [summaryData, setSummaryData] = useState({
    recentWorkouts: [], recentMeals: [], latestProgress: null,
    totalWorkouts: 0, todayCalories: 0
  });
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchSummary();
    }
  }, [activeTab, userData._id]);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:3000/api/dashboard/${userData._id}`);
      setSummaryData(res.data);
    } catch (err) {
      console.error("Error fetching summary:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('email', userData.email);
    data.append('profilePic', file);

    try {
      const res = await axios.put('http://localhost:3000/api/auth/upload-profile-pic', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage(res.data.message);
      setUserData({ ...userData, profilePic: res.data.profilePic });
    } catch (err) {
      setMessage(err.response?.data?.message || "Upload failed");
    }
  };

  const handleLogout = () => {
    setUserData(null);
    setMessage('Logged out successfully!');
  };

  const menuItems = [
    { id: 'dashboard', icon: '', label: 'Dashboard Overview' },
    { id: 'workouts', icon: '', label: 'Workout Tracker' },
    { id: 'nutrition', icon: '', label: 'Nutrition & Diet' },
    { id: 'progress', icon: '', label: 'Progress Tracking' },
    { id: 'analytics', icon: '', label: 'Analytics & Charts' },
    { id: 'search', icon: '', label: 'Search History' },
    { id: 'reports', icon: '', label: 'Export & Reports' },
    { id: 'notifications', icon: '', label: 'Reminders' },
    { id: 'settings', icon: '', label: 'Settings' },
    { id: 'support', icon: '', label: 'Help & Support' }
  ];

  // Theme support
  const settings = JSON.parse(localStorage.getItem(`settings_${userData._id}`) || '{}');
  const isDark = settings.theme !== 'light';

  const themeVars = isDark ? {
    bg: '#0f172a', surface: '#1e293b', border: '#334155', text: '#f8fafc', textMuted: '#94a3b8', primary: '#38bdf8'
  } : {
    bg: '#f1f5f9', surface: '#ffffff', border: '#cbd5e1', text: '#0f172a', textMuted: '#64748b', primary: '#0284c7'
  };

  return (
    <div style={{
      display: 'flex', width: '100vw', minHeight: '100vh',
      backgroundColor: themeVars.bg, color: themeVars.text,
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      position: 'absolute', top: 0, left: 0, overflowX: 'hidden'
    }}>
      
      {/* SIDEBAR NAVIGATION */}
      <div style={{
        width: sidebarOpen ? '260px' : '70px',
        backgroundColor: themeVars.surface,
        borderRight: `1px solid ${themeVars.border}`,
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100
      }}>
        <div style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', borderBottom: `1px solid ${themeVars.border}` }}>
          {sidebarOpen && <h2 style={{ margin: 0, color: themeVars.primary, fontSize: '20px' }}>Fitness Pro</h2>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', color: themeVars.textMuted, cursor: 'pointer', fontSize: '20px', padding: 0 }}>
            ☰
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {menuItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
              display: 'flex', alignItems: 'center', gap: '14px', padding: '12px',
              backgroundColor: activeTab === item.id ? (isDark ? 'rgba(56, 189, 248, 0.1)' : 'rgba(2, 132, 199, 0.1)') : 'transparent',
              color: activeTab === item.id ? themeVars.primary : themeVars.textMuted,
              border: 'none', borderRadius: '10px', cursor: 'pointer',
              fontWeight: activeTab === item.id ? '600' : '500',
              fontSize: '15px', transition: 'all 0.2s ease',
              justifyContent: sidebarOpen ? 'flex-start' : 'center',
              position: 'relative'
            }}>
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
              {activeTab === item.id && sidebarOpen && (
                <div style={{ position: 'absolute', right: '0', width: '4px', height: '60%', backgroundColor: themeVars.primary, borderRadius: '4px 0 0 4px' }}></div>
              )}
            </button>
          ))}
        </div>

        <div style={{ padding: '20px', borderTop: `1px solid ${themeVars.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ position: 'relative', cursor: 'pointer' }}>
            <img src={userData.profilePic || 'https://via.placeholder.com/150/475569/FFFFFF?text=No+Img'} alt="Profile" style={{
              width: sidebarOpen ? '50px' : '40px', height: sidebarOpen ? '50px' : '40px', borderRadius: '50%', objectFit: 'cover',
              border: `2px solid ${themeVars.primary}`, transition: 'all 0.3s'
            }} />
            <input type="file" onChange={handleFileUpload} accept="image/*" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} title="Change Profile Picture" />
          </div>
          {sidebarOpen && (
            <div style={{ textAlign: 'center', marginTop: '10px', width: '100%' }}>
              <p style={{ margin: 0, fontWeight: '600', fontSize: '14px', color: themeVars.text }}>{userData.name}</p>
              <button onClick={() => setIsEditingProfile(true)} style={{ background: 'none', border: 'none', color: themeVars.primary, fontSize: '12px', cursor: 'pointer', marginTop: '4px' }}>Edit Profile</button>
              <button onClick={handleLogout} style={{ width: '100%', padding: '8px', marginTop: '12px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div style={{ 
        flex: 1, marginLeft: sidebarOpen ? '260px' : '70px', 
        padding: '30px 40px', transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        maxWidth: '1400px', boxSizing: 'border-box'
      }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ margin: 0, fontSize: '28px', color: themeVars.text, fontWeight: '700' }}>
            {menuItems.find(i => i.id === activeTab)?.label}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ backgroundColor: themeVars.surface, padding: '8px 16px', borderRadius: '20px', fontSize: '13px', color: themeVars.textMuted, border: `1px solid ${themeVars.border}` }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <button onClick={() => setActiveTab('notifications')} style={{ background: themeVars.surface, border: `1px solid ${themeVars.border}`, borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '18px' }}>
              
            </button>
          </div>
        </div>

        {/* TAB CONTENT ROUTING */}
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          
          {activeTab === 'dashboard' && (
            loading ? (
              <div style={{ textAlign: 'center', padding: '100px 0', color: themeVars.textMuted }}>Loading dashboard data...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Stats Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                  <div style={{ backgroundColor: themeVars.surface, padding: '20px', borderRadius: '16px', border: `1px solid ${themeVars.border}`, display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', padding: '16px', borderRadius: '12px', color: '#38bdf8', fontSize: '24px' }}></div>
                    <div><p style={{ margin: 0, color: themeVars.textMuted, fontSize: '13px' }}>Total Workouts</p><h3 style={{ margin: '4px 0 0', fontSize: '24px', color: themeVars.text }}>{summaryData.totalWorkouts}</h3></div>
                  </div>
                  <div style={{ backgroundColor: themeVars.surface, padding: '20px', borderRadius: '16px', border: `1px solid ${themeVars.border}`, display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', padding: '16px', borderRadius: '12px', color: '#f59e0b', fontSize: '24px' }}></div>
                    <div><p style={{ margin: 0, color: themeVars.textMuted, fontSize: '13px' }}>Today's Calories</p><h3 style={{ margin: '4px 0 0', fontSize: '24px', color: themeVars.text }}>{summaryData.todayCalories} <span style={{ fontSize: '14px', color: themeVars.textMuted }}>kcal</span></h3></div>
                  </div>
                  <div style={{ backgroundColor: themeVars.surface, padding: '20px', borderRadius: '16px', border: `1px solid ${themeVars.border}`, display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'rgba(74, 222, 128, 0.1)', padding: '16px', borderRadius: '12px', color: '#4ade80', fontSize: '24px' }}></div>
                    <div><p style={{ margin: 0, color: themeVars.textMuted, fontSize: '13px' }}>Current Weight</p><h3 style={{ margin: '4px 0 0', fontSize: '24px', color: themeVars.text }}>{summaryData.latestProgress?.weight || '--'} <span style={{ fontSize: '14px', color: themeVars.textMuted }}>kg</span></h3></div>
                  </div>
                  <div style={{ backgroundColor: themeVars.surface, padding: '20px', borderRadius: '16px', border: `1px solid ${themeVars.border}`, display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', padding: '16px', borderRadius: '12px', color: '#8b5cf6', fontSize: '24px' }}></div>
                    <div><p style={{ margin: 0, color: themeVars.textMuted, fontSize: '13px' }}>Fitness Goal</p><h3 style={{ margin: '4px 0 0', fontSize: '20px', color: themeVars.text }}>{userData.fitnessGoal || 'Not Set'}</h3></div>
                  </div>
                </div>

                {/* Main Dashboard Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                  
                  {/* Left Column */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Welcome Banner */}
                    <div style={{ background: `linear-gradient(135deg, ${themeVars.primary}, #8b5cf6)`, padding: '32px', borderRadius: '20px', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', right: '-20px', top: '-40px', fontSize: '180px', opacity: 0.1 }}>👋</div>
                      <h2 style={{ margin: '0 0 10px', fontSize: '28px' }}>Welcome back, {userData.name.split(' ')[0]}!</h2>
                      <p style={{ margin: 0, fontSize: '15px', opacity: 0.9, maxWidth: '80%' }}>You're doing great! Keep up the consistency to reach your {userData.fitnessGoal?.toLowerCase() || 'fitness'} goals.</p>
                      <button onClick={() => setActiveTab('workouts')} style={{ marginTop: '20px', backgroundColor: '#fff', color: themeVars.primary, padding: '10px 24px', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>
                        Start a Workout
                      </button>
                    </div>

                    {/* Recent Workouts */}
                    <div style={{ backgroundColor: themeVars.surface, padding: '24px', borderRadius: '16px', border: `1px solid ${themeVars.border}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ margin: 0, color: themeVars.text, fontSize: '18px' }}>Recent Workouts</h3>
                        <button onClick={() => setActiveTab('workouts')} style={{ background: 'none', border: 'none', color: themeVars.primary, cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>View All</button>
                      </div>
                      
                      {summaryData.recentWorkouts.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '30px 0', color: themeVars.textMuted }}>No workouts logged yet.</div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {summaryData.recentWorkouts.map(w => (
                            <div key={w._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', backgroundColor: themeVars.bg, borderRadius: '10px', borderLeft: '4px solid #38bdf8' }}>
                              <div>
                                <h4 style={{ margin: 0, color: themeVars.text, fontSize: '15px' }}>{w.routineName}</h4>
                                <span style={{ color: themeVars.textMuted, fontSize: '12px' }}>{w.category} • {w.exercises.length} exercises</span>
                              </div>
                              <span style={{ color: themeVars.textMuted, fontSize: '12px' }}>{new Date(w.date).toLocaleDateString()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* BMI Card */}
                    <div style={{ backgroundColor: themeVars.surface, padding: '24px', borderRadius: '16px', border: `1px solid ${themeVars.border}`, textAlign: 'center' }}>
                      <h3 style={{ margin: '0 0 16px', color: themeVars.text, fontSize: '16px', textAlign: 'left' }}>Body Mass Index</h3>
                      <div style={{ width: '120px', height: '120px', borderRadius: '50%', border: `8px solid ${themeVars.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <span style={{ fontSize: '32px', fontWeight: '700', color: themeVars.text }}>{userData.bmi || '--'}</span>
                      </div>
                      <p style={{ margin: 0, color: themeVars.textMuted, fontSize: '13px' }}>
                        Based on height: {userData.height}cm & weight: {userData.weight}kg
                      </p>
                    </div>

                    {/* Recent Meals */}
                    <div style={{ backgroundColor: themeVars.surface, padding: '24px', borderRadius: '16px', border: `1px solid ${themeVars.border}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ margin: 0, color: themeVars.text, fontSize: '18px' }}>Recent Meals</h3>
                        <button onClick={() => setActiveTab('nutrition')} style={{ background: 'none', border: 'none', color: '#4ade80', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>View All</button>
                      </div>
                      
                      {summaryData.recentMeals.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '30px 0', color: themeVars.textMuted }}>No meals logged yet.</div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {summaryData.recentMeals.slice(0,4).map(m => (
                            <div key={m._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: themeVars.bg, borderRadius: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '20px' }}>{m.mealType === 'Breakfast' ? '' : m.mealType === 'Lunch' ? '' : m.mealType === 'Dinner' ? '' : ''}</span>
                                <div>
                                  <h4 style={{ margin: 0, color: themeVars.text, fontSize: '14px' }}>{m.mealType}</h4>
                                  <span style={{ color: themeVars.textMuted, fontSize: '11px' }}>{m.items.length} items</span>
                                </div>
                              </div>
                              <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: '600' }}>{m.totalCalories} cal</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            )
          )}

          {activeTab === 'workouts' && <WorkoutTracker userId={userData._id} setMessage={setMessage} />}
          {activeTab === 'nutrition' && <NutritionTracker userId={userData._id} setMessage={setMessage} />}
          {activeTab === 'progress' && <ProgressTracker userId={userData._id} setMessage={setMessage} />}
          {activeTab === 'analytics' && <Analytics userId={userData._id} />}
          {activeTab === 'search' && <SearchFilter userId={userData._id} />}
          {activeTab === 'notifications' && <Notifications userData={userData} />}
          {activeTab === 'settings' && <Settings userData={userData} />}
          {activeTab === 'reports' && <Reports userId={userData._id} userData={userData} />}
          {activeTab === 'support' && <Support userData={userData} />}

        </div>
      </div>

      {isEditingProfile && (
        <ProfileEditor 
          userData={userData} 
          setUserData={setUserData} 
          setMessage={setMessage} 
          onClose={() => setIsEditingProfile(false)} 
        />
      )}

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
}

export default Dashboard;