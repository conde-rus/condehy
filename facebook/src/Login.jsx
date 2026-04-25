import { useState } from 'react';
import { useAuth } from './AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate('/feed');
    } else {
      alert(result.error || 'Credenciales incorrectas');
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    const result = await login('conde@facebook.com', 'pass123');
    setLoading(false);
    if (result.success) {
      navigate('/feed');
    }
  };

  return (
    <div className="auth-container">
      <h2>Iniciar Sesión</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Iniciando...' : 'Iniciar Sesión'}
        </button>
      </form>
      <button type="button" style={{ marginTop: '12px' }} onClick={handleDemoLogin} disabled={loading}>
        {loading ? 'Cargando...' : 'Iniciar con cuenta demo'}
      </button>
      <p>¿No tienes cuenta? <Link to="/signup">Regístrate</Link></p>
    </div>
  );
}

export default Login;