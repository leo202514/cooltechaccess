import React, { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';
import './index.css';

function App() {
  // Initialize state from localStorage to persist session on refresh
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role'));
  const [view, setView] = useState('dashboard');

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    setView('dashboard');
  };

  const handleLoginSuccess = (newToken, userRole) => {
    setToken(newToken);
    setRole(userRole);
  };

  return (
    <div className="App">
      <header className="navbar">
        <h1>Cool Tech Credential Manager</h1>
        <div className="nav-controls">
          {/* Only show Admin button if the role matches strictly */}
          {token && role === 'Admin' && (
            <button
              className="nav-btn"
              onClick={() =>
                setView(view === 'dashboard' ? 'users' : 'dashboard')
              }
            >
              {view === 'dashboard' ? 'Manage Users' : 'View Dashboard'}
            </button>
          )}
          {token && (
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          )}
        </div>
      </header>

      <main className="container">
        {!token ? (
          <div className="auth-forms">
            <Login setToken={handleLoginSuccess} />
            <hr />
            <Register />
          </div>
        ) : /* Toggle component based on 'view' state */
        view === 'dashboard' ? (
          <Dashboard />
        ) : (
          <UserManagement />
        )}
      </main>

      <ToastContainer position="bottom-right" />
    </div>
  );
}

export default App;
