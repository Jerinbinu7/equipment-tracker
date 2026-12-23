import { useState } from 'react';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';

const REQUIRE_AUTH = import.meta.env.VITE_REQUIRE_AUTH === 'true';

export default function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('eyerov_token')
  );

  const handleLogout = () => {
    localStorage.removeItem('eyerov_token');
    setToken(null);
  };

  if (REQUIRE_AUTH && !token) {
    return <Login onLoginSuccess={(newToken) => setToken(newToken)} />;
  }

  return <Dashboard onLogout={handleLogout} showLogout={REQUIRE_AUTH} />;
}
