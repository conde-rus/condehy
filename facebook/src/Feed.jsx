import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Post from './Post';

const sidebarItems = [
  { name: 'Meta AI', icon: '🤖' },
  { name: 'Manus AI', icon: '🧠' },
  { name: 'Amigos', icon: '👥' },
  { name: 'Panel', icon: '📊' },
  { name: 'Marketplace', icon: '🏪' },
  { name: 'Recuerdos', icon: '🎞️' },
  { name: 'Guardado', icon: '🔖' },
  { name: 'Grupos', icon: '👥' }
];

function Feed() {
  const navigate = useNavigate();
  const { currentUser, users, posts, addPost, likePost, addComment, likeComment, replyToComment, likeReply, sharePost, featuredStory, reactToFeaturedStory, logout, acceptFriendRequest, rejectFriendRequest, sendFriendRequest } = useAuth();
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState('');

  const handleNewPost = (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    addPost({
      content: newPostContent,
      image: newPostImage,
      time: 'Ahora',
      userName: currentUser.name
    });
    setNewPostContent('');
    setNewPostImage('');
  };

  const handleFeaturedReaction = (type) => {
    reactToFeaturedStory(type);
  };

  const enrichedPosts = posts.map(p => ({
    ...p,
    userName: p.userName || 'Usuario',
    currentUserId: currentUser.id,
    comments: (p.comments || []).map(c => ({
      ...c,
      userName: c.userName || 'Usuario',
      likes: c.likes || [],
      replies: (c.replies || []).map(r => ({
        ...r,
        userName: r.userName || 'Usuario',
        likes: r.likes || []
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
          <button className="top-icon active" title="Inicio" onClick={() => navigate('/feed')}>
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
            {users.length > 0 && <span className="badge">1</span>}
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
          <div className="sidebar-list">
            {sidebarItems.map(item => (
              <div key={item.name} className="sidebar-item">
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </div>
            ))}
          </div>
          <button className="sidebar-logout" onClick={logout}>Cerrar Sesión</button>
        </aside>

        <main className="main-content">
          <section className="story-strip">
            <div className="story-add">
              <div className="story-add-icon">+</div>
              <span>Crear historia</span>
            </div>

            <div className="story-card featured-story-card">
              <div className="featured-story-image" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80)' }} />
              <div className="featured-story-content">
                <div className="featured-story-title">Piolo Stunt</div>
                <div className="featured-story-time">21 h</div>
                <div className="featured-story-text">Mira esta historia destacada y reacciona con ♥️ 😍 o 😂.</div>
                <div className="featured-story-actions">
                  <button onClick={() => handleFeaturedReaction('like')}>👍</button>
                  <button onClick={() => handleFeaturedReaction('love')}>❤️</button>
                  <button onClick={() => handleFeaturedReaction('laugh')}>😂</button>
                </div>
                <div className="featured-story-counts">
                  <span>👍 {featuredStory?.reactions.like ?? 0}</span>
                  <span>❤️ {featuredStory?.reactions.love ?? 0}</span>
                  <span>😂 {featuredStory?.reactions.laugh ?? 0}</span>
                </div>
              </div>
            </div>

            {[...Array(4)].map((_, index) => (
              <div key={index} className="story-card">
                <div className="story-user">Usuario {index + 1}</div>
              </div>
            ))}
          </section>

          <section className="create-post-card">
            <div className="create-post-header">
              <div className="fb-avatar"></div>
              <input
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={`¿Qué estás pensando, ${currentUser.name.split(' ')[0]}?`}
              />
            </div>
            <div className="create-post-actions">
              <input
                type="url"
                value={newPostImage}
                onChange={(e) => setNewPostImage(e.target.value)}
                placeholder="Adjuntar URL de imagen"
              />
              <button onClick={handleNewPost}>Publicar</button>
            </div>
          </section>

          <section className="feed-list">
            {enrichedPosts.map(post => (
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
            ))}
          </section>
        </main>

        <aside className="right-card">
          <div className="right-section">
            <h3>Solicitudes de amistad</h3>
            {users.filter(u => currentUser.friendRequests?.includes(u.id)).map(user => (
              <div key={user.id} className="friend-request-item">
                <div className="fb-avatar"></div>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <div className="request-actions">
                  <button onClick={() => acceptFriendRequest(user.id)}>Confirmar</button>
                  <button className="secondary" onClick={() => rejectFriendRequest(user.id)}>Eliminar</button>
                </div>
              </div>
            ))}
            {!users.filter(u => currentUser.friendRequests?.includes(u.id)).length && (
              <p>No hay solicitudes pendientes.</p>
            )}
          </div>
          <div className="right-section">
            <h3>Cumpleaños</h3>
            <p><strong>Andrea TC</strong> cumple años hoy.</p>
          </div>
          <div className="right-section">
            <h3>Publicidad</h3>
            <div className="ad-card">
              <strong>Adobe Photoshop</strong>
              <p>Mezcla rápida de fotos. Resultados realistas.</p>
            </div>
            <div className="ad-card">
              <strong>ChatPDF</strong>
              <p>Estudia de forma más inteligente. ¡Chatea con tus documentos!</p>
            </div>
          </div>
          <div className="right-nav">
            <Link to="/profile">Perfil</Link>
            <Link to="/messages">Mensajes</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Feed;
