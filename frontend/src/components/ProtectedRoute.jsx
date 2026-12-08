import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Only lets the right role in. Everyone else goes back to the login page.
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}
