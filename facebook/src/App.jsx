import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './Login';
import Signup from './Signup';
import Feed from './Feed';
import Profile from './Profile';
import Messages from './Messages';
import Notifications from './Notifications';
import Friends from './Friends';
import Shorts from './Shorts';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/feed" element={<PrivateRoute><Feed /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />
          <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
          <Route path="/friends" element={<PrivateRoute><Friends /></PrivateRoute>} />
          <Route path="/shorts" element={<PrivateRoute><Shorts /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/feed" />} />
          <Route path="*" element={<Navigate to="/feed" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

function PrivateRoute({ children }) {
  const { currentUser, initialized } = useAuth();
  if (!initialized) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;
  return currentUser ? children : <Navigate to="/login" />;
}

export default App;