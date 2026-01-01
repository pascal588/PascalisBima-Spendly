import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { useEffect } from 'react';
import { Toaster } from 'sonner';

function App() {
  const { isAuthenticated, user, setTheme } = useAuthStore();

  useEffect(() => {
    // Inisialisasi Tema
    const storedTheme = localStorage.getItem('spendly_theme') || (user?.theme) || 'system';
    setTheme(storedTheme);
  }, [setTheme, user]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
        />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Toaster position="top-center" richColors closeButton duration={2000} />
    </BrowserRouter>
  );
}

export default App;
