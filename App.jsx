import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Suspense, lazy } from 'react';
import Navbar from './components/Navbar';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Orders = lazy(() => import('./pages/Orders'));
const Chat = lazy(() => import('./pages/Chat'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/chat" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/chat" /> : <Register />} />
        <Route path="/" element={<Navigate to={user ? '/chat' : '/login'} />} />
        <Route path="/chat" element={
          <ProtectedRoute>
            <SocketProvider>
              <div className="min-h-screen bg-slate-900">
                <Navbar />
                <main className="container mx-auto px-4 py-6 max-w-7xl">
                  <Chat />
                </main>
              </div>
            </SocketProvider>
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <SocketProvider>
              <div className="min-h-screen bg-slate-900">
                <Navbar />
                <main className="container mx-auto px-4 py-6 max-w-7xl">
                  <Dashboard />
                </main>
              </div>
            </SocketProvider>
          </ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute>
            <SocketProvider>
              <div className="min-h-screen bg-slate-900">
                <Navbar />
                <main className="container mx-auto px-4 py-6 max-w-7xl">
                  <Orders />
                </main>
              </div>
            </SocketProvider>
          </ProtectedRoute>
        } />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}