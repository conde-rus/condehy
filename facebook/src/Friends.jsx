import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

function Friends() {
  const navigate = useNavigate();
  const { currentUser, users, logout, sendFriendRequest } = useAuth();

  const friendList = users.filter(u => currentUser?.friends?.includes(u.id));
  const friendSuggestions = users.filter(u => u.id !== currentUser?.id && !currentUser?.friends?.includes(u.id) && !currentUser?.friendRequests?.includes(u.id));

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
          <button className="top-icon" title="Vídeos" onClick={() => navigate('/shorts')}>
            <span className="icon-video">📺</span>
          </button>
          <button className="top-icon active" title="Amigos" onClick={() => navigate('/friends')}>
            <span className="icon-friends">👥</span>
          </button>
          <button className="top-icon" title="Mensajes" onClick={() => navigate('/messages')}>
            <span className="icon-messages">💬</span>
            {users.filter(u => u.id !== currentUser?.id).length > 0 && <span className="badge">1</span>}
          </button>
          <button className="top-icon" title="Notificaciones" onClick={() => navigate('/notifications')}>
            <span className="icon-notifications">🔔</span>
            {users.filter(u => currentUser?.friendRequests?.includes(u.id)).length > 0 && (
              <span className="badge">{users.filter(u => currentUser?.friendRequests?.includes(u.id)).length}</span>
            )}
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
          <section className="friends-container">
            <h2>Amigos ({friendList.length})</h2>
            <div className="friends-grid">
              {friendList.length ? friendList.map(friend => (
                <div key={friend.id} className="friend-card">
                  <div className="fb-avatar friend-avatar"></div>
                  <strong>{friend.name}</strong>
                  <small>{friend.email}</small>
                  <button className="friend-action-btn">Ver Perfil</button>
                  <button className="friend-action-btn secondary" onClick={() => navigate(`/messages?user=${friend.id}`)}>Enviar Mensaje</button>
                </div>
              )) : (
                <div className="friend-card">
                  <p>No tienes amigos todavía. Acepta solicitudes para comenzar a chatear.</p>
                </div>
              )}
            </div>
          </section>
        </main>

        <aside className="right-card">
          <h3>Sugerencias de amistad</h3>
          {friendSuggestions.length ? friendSuggestions.slice(0, 5).map(user => (
            <div key={user.id} className="suggestion-item">
              <div className="fb-avatar"></div>
              <div>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
              <button className="friend-action-btn" onClick={() => sendFriendRequest(user.id)}>Agregar amigo</button>
            </div>
          )) : (
            <p>No hay más sugerencias.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Friends;
