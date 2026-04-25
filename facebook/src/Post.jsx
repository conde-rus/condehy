import { useState } from 'react'
import './App.css'

function Post({ post, onLike, onComment, onLikeComment, onReply, onLikeReply, onShare }) {
  const [inputComentario, setInputComentario] = useState('');
  const [showComments, setShowComments] = useState(false);

  const agregarComentarioPrincipal = (e) => {
    e.preventDefault();
    if (!inputComentario.trim()) return;
    onComment(post.id, { texto: inputComentario });
    setInputComentario('');
  };

  const likeAComentario = (commentId) => {
    onLikeComment(post.id, commentId);
  };

  const responderAComentario = (commentId) => {
    const texto = prompt('Escribe tu respuesta:');
    if (!texto) return;
    onReply(post.id, commentId, { texto });
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="fb-avatar"></div>
        <div>
          <span className="fb-user-name">{post.userName}</span>
          <span className="fb-post-time">{post.time}</span>
        </div>
      </div>

      <div className="post-body">
        <div className="post-content">{post.content}</div>
        {post.image && <img src={post.image} alt="Post" className="post-image" />}
      </div>

      <div className="post-stats">
        <span>👍 {(post.likes || []).length}</span>
        <span>{(post.comments || []).length} comentarios</span>
      </div>

      <div className="post-actions">
        <button
          className={`post-action-btn ${(post.likes || []).includes(post.currentUserId) ? 'active' : ''}`}
          onClick={() => onLike(post.id)}
        >
          👍 Me gusta
        </button>
        <button className="post-action-btn" onClick={() => setShowComments(!showComments)}>
          💬 Comentar
        </button>
        <button className="post-action-btn" onClick={() => onShare(post.id)}>
          🔗 Compartir
        </button>
      </div>

      {showComments && (
        <div className="fb-comment-section">
          {(post.comments || []).map(com => (
            <div key={com.id} style={{ marginBottom: '16px' }}>
              <div className="fb-comment-item">
                <div className="fb-comment-avatar"></div>
                <div>
                  <div className="fb-comment-bubble">
                    <span className="fb-comment-user">{com.userName}</span>
                    {com.texto}
                  </div>
                  <div className="fb-comment-actions">
                    <span onClick={() => likeAComentario(com.id)}>
                      Me gusta {(com.likes || []).length > 0 && `(${(com.likes || []).length})`}
                    </span>
                    <span onClick={() => responderAComentario(com.id)}>
                      Responder
                    </span>
                  </div>
                </div>
              </div>

              {(com.replies || []).length > 0 && (
                <div className="fb-replies-container">
                  {(com.replies || []).map(res => (
                    <div key={res.id} className="fb-reply-item">
                      <div className="fb-reply-avatar"></div>
                      <div>
                        <div className="fb-comment-bubble">
                          <span className="fb-comment-user">{res.userName}</span>
                          {res.texto}
                        </div>
                        <div className="fb-comment-actions">
                          <span onClick={() => onLikeReply(post.id, com.id, res.id)}>
                            Me gusta {(res.likes || []).length > 0 && `(${(res.likes || []).length})`}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          <form onSubmit={agregarComentarioPrincipal} className="comment-input">
            <div className="fb-comment-avatar"></div>
            <input
              placeholder="Escribe un comentario..."
              value={inputComentario}
              onChange={(e) => setInputComentario(e.target.value)}
            />
          </form>
        </div>
      )}
    </div>
  );
}

export default Post;
