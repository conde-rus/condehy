import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useEffect, useState } from 'react';

function Messages() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, users, logout, sendMessage, getConversation, acceptFriendRequest, rejectFriendRequest, fetchConversation } = useAuth();
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageInput, setMessageInput] = useState('');

  const friends = users.filter(u => currentUser?.friends?.includes(u.id));
  const pendingRequests = users.filter(u => currentUser?.friendRequests?.includes(u.id));
  const allContacts = users.filter(u => u.id !== currentUser?.id);

  useEffect(() => {
    const queryUserId = searchParams.get('user');
    const targetId = queryUserId ? Number(queryUserId) : null;
    const target = friends.find(u => u.id === targetId);
    if (target) {
      setSelectedUser(target);
    }
  }, [searchParams, friends]);

  useEffect(() => {
    if (selectedUser) {
      fetchConversation(selectedUser.id);
    }
  }, [selectedUser, fetchConversation]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedUser) return;
    sendMessage(selectedUser.id, messageInput.trim());
    setMessageInput('');
  };

  const conversation = selectedUser ? getConversation(selectedUser.id) : [];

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
          <button className="top-icon" title="Amigos" onClick={() => navigate('/friends')}>
            <span className="icon-friends">👥</span>
          </button>
          <button className="top-icon active" title="Mensajes" onClick={() => navigate('/messages')}>
            <span className="icon-messages">💬</span>
            {users.filter(u => u.id !== currentUser?.id).length > 0 && <span className="badge">1</span>}
          </button>
          <button className="top-icon" title="Notificaciones" onClick={() => navigate('/notifications')}>
            <span className="icon-notifications">🔔</span>
            {pendingRequests.length > 0 && (
              <span className="badge">{pendingRequests.length}</span>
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
          <section className="messages-layout">
            <div className="messages-sidebar">
              <div className="messages-panel">
                <h3>Contactos</h3>
                {allContacts.length ? (
                  <div className="contacts-list">
                    {allContacts.map(user => (
                      <div
                        key={user.id}
                        className={`contact-item ${selectedUser?.id === user.id ? 'active' : ''}`}
                        onClick={() => setSelectedUser(user)}
                      >
                        <div className="fb-avatar"></div>
                        <div className="contact-info">
                          <strong>{user.name}</strong>
                          <small>{friends.includes(user) ? 'Amigo' : 'Contacto'}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No hay contactos disponibles.</p>
                )}
              </div>

              <div className="requests-panel">
                <h4>Solicitudes de amistad</h4>
                {pendingRequests.length ? (
                  pendingRequests.map(user => (
                    <div key={user.id} className="request-item">
                      <div className="fb-avatar"></div>
                      <div className="request-info">
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                      <div className="request-actions">
                        <button onClick={() => acceptFriendRequest(user.id)}>Aceptar</button>
                        <button className="secondary" onClick={() => rejectFriendRequest(user.id)}>Rechazar</button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No hay solicitudes nuevas.</p>
                )}
              </div>
            </div>

            {selectedUser ? (
              <div className="chat-window">
                <div className="chat-header">
                  <strong>{selectedUser.name}</strong>
                  <small>Amigo</small>
                </div>
                <div className="chat-messages">
                  {conversation.map((msg, idx) => (
                    <div key={idx} className={`message ${msg.from === currentUser.id ? 'sent' : 'received'}`}>
                      <div className="message-content">{msg.text}</div>
                      <div className="message-time">{msg.time}</div>
                    </div>
                  ))}
                </div>
                <div className="chat-input-area">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Escribe un mensaje..."
                  />
                  <button onClick={handleSendMessage}>Enviar</button>
                </div>
              </div>
            ) : (
              <div className="no-chat-selected">
                <p>Selecciona un contacto para chatear.</p>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Messages;