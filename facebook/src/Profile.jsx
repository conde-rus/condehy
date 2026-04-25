import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router-dom';
import Post from './Post';

function Profile() {
  const navigate = useNavigate();
  const { currentUser, users, posts, likePost, addComment, likeComment, replyToComment, likeReply, sharePost, logout } = useAuth();

  const userPosts = posts.filter(p => p.userId === currentUser.id).map(p => ({
    ...p,
    userName: currentUser.name,
    currentUserId: currentUser.id,
    comments: p.comments.map(c => ({
      ...c,
      userName: c.userName || 'Usuario',
      replies: c.replies.map(r => ({
        ...r,
        userName: r.userName || 'Usuario'
      }))
    }))
  }));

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
          <button className="top-icon active user-avatar" title="Perfil" onClick={() => navigate('/profile')}>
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
              <small>Perfil</small>
            </div>
          </div>
          <button className="sidebar-logout" onClick={logout}>Cerrar Sesión</button>
        </aside>

        <main className="main-content">
          <section className="profile-card">
            <div className="profile-info">
              <div className="fb-avatar-large"></div>
              <h2>{currentUser.name}</h2>
              <p>{currentUser.email}</p>
            </div>

            <div className="profile-posts">
              <h3>Mis Publicaciones</h3>
              {userPosts.length ? userPosts.map(post => (
                <Post
                  key={post.id}
                  post={post}
                  onLike={likePost}
                  onComment={addComment}
                  onLikeComment={likeComment}
                  onReply={replyToComment}
                  onLikeReply={likeReply}
                  onShare={sharePost}
                />
              )) : (
                <p>No hay publicaciones todavía.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Profile;