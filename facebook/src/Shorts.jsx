import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useState } from 'react';

function Shorts() {
  const navigate = useNavigate();
  const { currentUser, users, logout } = useAuth();
  const [selectedShort, setSelectedShort] = useState(0);

  const shorts = [
    { id: 1, title: 'Momento épico', user: 'Andrea Carolina', likes: 234, comments: 12, duration: '0:15' },
    { id: 2, title: 'Viaje increíble', user: 'Juan Perez', likes: 567, comments: 45, duration: '0:30' },
    { id: 3, title: 'Tutorial rápido', user: 'Maria López', likes: 789, comments: 67, duration: '0:45' },
    { id: 4, title: 'Risas garantizadas', user: 'Carlos Díaz', likes: 432, comments: 23, duration: '0:20' }
  ];

  return (
    <div className="app-shell">
      <div className="fb-topbar">
        <div className="fb-topbar-left">
          <div className="fb-logo">f</div>
          <div className="fb-search">
            <span>🔍</span>
            <input placeholder="Buscar en Facebook" />
          </div>
        </div>
        <div className="fb-topbar-right">
          <button className="top-icon" title="Inicio" onClick={() => navigate('/feed')}>
            <span className="icon-home">🏠</span>
          </button>
          <button className="top-icon active" title="Vídeos" onClick={() => navigate('/shorts')}>
            <span className="icon-video">📺</span>
          </button>
          <button className="top-icon" title="Amigos" onClick={() => navigate('/friends')}>
            <span className="icon-friends">👥</span>
          </button>
          <button className="top-icon" title="Mensajes" onClick={() => navigate('/messages')}>
            <span className="icon-messages">💬</span>
            {users.filter(u => u.id !== currentUser?.id).length > 0 && <span className="badge">1</span>}
          </button>
          <button className="top-icon" title="Notificaciones" onClick={() => navigate('/notifications')}>
            <span className="icon-notifications">🔔</span>
            <span className="badge">4</span>
          </button>
          <button className="top-icon user-avatar" title="Perfil" onClick={() => navigate('/profile')}>
            {currentUser.name[0].toUpperCase()}
          </button>
        </div>
      </div>

      <div className="page-grid">
        <aside className="sidebar-card">
          <div className="sidebar-profile">
            <div className="fb-avatar"></div>
            <div>
              <strong>{currentUser.name}</strong>
              <small>Ver tu perfil</small>
            </div>
          </div>
          <button className="sidebar-logout" onClick={logout}>Cerrar Sesión</button>
        </aside>

        <main className="main-content">
          <section className="shorts-container">
            <h2>Videos Cortos</h2>
            <div className="shorts-viewer">
              <div className="short-player">
                <div className="short-video">
                  📹
                  <span>{shorts[selectedShort].duration}</span>
                </div>
                <div className="short-info">
                  <h3>{shorts[selectedShort].title}</h3>
                  <p>Por: {shorts[selectedShort].user}</p>
                </div>
              </div>
              <div className="short-actions">
                <button className="short-action">👍 {shorts[selectedShort].likes}</button>
                <button className="short-action">💬 {shorts[selectedShort].comments}</button>
                <button className="short-action">📤</button>
              </div>
            </div>
            <div className="shorts-queue">
              <h4>Siguientes</h4>
              {shorts.map((short, idx) => (
                <div
                  key={short.id}
                  className={`short-queue-item ${idx === selectedShort ? 'active' : ''}`}
                  onClick={() => setSelectedShort(idx)}
                >
                  <span className="short-queue-icon">📹</span>
                  <div>
                    <strong>{short.title}</strong>
                    <small>{short.user}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <aside className="right-card">
          <h3>Destacados</h3>
          <p>Mira los videos más populares.</p>
        </aside>
      </div>
    </div>
  );
}

export default Shorts;
