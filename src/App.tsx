import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Dashboard } from './components/Dashboard';

export type User = {
  id: string;
  email: string;
  name: string;
};

export type Contact = {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'dashboard'>('login');

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('currentUser');
    if (token && user) {
      setCurrentUser(JSON.parse(user));
      setView('dashboard');
    }
  }, []);

  const handleLogin = (user: User, token: string) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleRegister = (user: User, token: string) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    setView('login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {view === 'login' && (
        <Login 
          onLogin={handleLogin} 
          onSwitchToRegister={() => setView('register')} 
        />
      )}
      {view === 'register' && (
        <Register 
          onRegister={handleRegister} 
          onSwitchToLogin={() => setView('login')} 
        />
      )}
      {view === 'dashboard' && currentUser && (
        <Dashboard 
          user={currentUser} 
          onLogout={handleLogout} 
        />
      )}
    </div>
  );
}
