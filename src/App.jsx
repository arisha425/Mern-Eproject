import React, { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

function App() {
  const [userData, setUserData] = useState(null); 
  const [view, setView] = useState('login'); 
  const [message, setMessage] = useState('');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100vw' }}>
      {message && <p style={{ position: 'fixed', top: '10px', right: '10px', zIndex: 9999, backgroundColor: '#22c55e', padding: '10px 20px', borderRadius: '8px', color: '#fff' }}>{message}</p>}
      
      {userData ? (
        <Dashboard userData={userData} setUserData={setUserData} setMessage={setMessage} />
      ) : (
        <div style={{ width: '100%', maxWidth: '450px', padding: '20px' }}>
          {view === 'login' ? (
            <Login setView={setView} setUserData={setUserData} setMessage={setMessage} />
          ) : (
            <Register setView={setView} setMessage={setMessage} />
          )}
        </div>
      )}
    </div>
  );
}

export default App;