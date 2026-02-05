import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import demoVideos from '../data/demoVideos';

const USER_VIDEOS_KEY = 'ladridos_user_videos';
const REACTIONS_KEY = 'ladridos_reactions';
const COMMENTS_KEY = 'ladridos_comments';

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function loadJson(key, fallback) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

export default function Home() {
  const [reactionMap, setReactionMap] = useState(() => loadJson(REACTIONS_KEY, {}));
  const [commentMap, setCommentMap] = useState(() => loadJson(COMMENTS_KEY, {}));
  const [userVideos, setUserVideos] = useState(() => loadJson(USER_VIDEOS_KEY, []));

  const feed = [...userVideos, ...demoVideos];

  useEffect(() => {
    localStorage.setItem(REACTIONS_KEY, JSON.stringify(reactionMap));
  }, [reactionMap]);

  useEffect(() => {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(commentMap));
  }, [commentMap]);

  useEffect(() => {
    const refresh = () => {
      setUserVideos(loadJson(USER_VIDEOS_KEY, []));
    };
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const handleReaction = (id, type) => {
    setReactionMap(prev => {
      const current = prev[id] || { like: 0, love: 0, sad: 0, fun: 0 };
      return { ...prev, [id]: { ...current, [type]: current[type] + 1 } };
    });
  };

  const handleComment = (id, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (countWords(trimmed) > 30) return;

    setCommentMap(prev => {
      const current = prev[id] || [];
      return { ...prev, [id]: [...current, trimmed] };
    });
  };

  return (
    <div className="home">
      <div className="home-hero">
        <div>
          <h1>Videos de perros, historias reales.</h1>
          <p className="hero-copy">
            Mira los ultimos videos y entra a la Caninoteca.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="hero-button" to="/caninoteca">Ir a Caninoteca</Link>
          <Link className="hero-button ghost" to="/auth">Inicia sesion</Link>
        </div>
      </div>

      <section className="video-feed">
        {feed.map(video => {
          const reactions = reactionMap[video.id] || { like: 0, love: 0, sad: 0, fun: 0 };
          const comments = commentMap[video.id] || [];
          return (
            <article key={video.id} className="video-card">
              <p className="video-caption">{video.caption}</p>
              <video className="video-player" src={video.src} controls preload="metadata" />
              <div className="video-actions">
                <button type="button" onClick={() => handleReaction(video.id, 'like')}>Me gusta {reactions.like}</button>
                <button type="button" onClick={() => handleReaction(video.id, 'love')}>Adorable {reactions.love}</button>
                <button type="button" onClick={() => handleReaction(video.id, 'sad')}>Triste {reactions.sad}</button>
                <button type="button" onClick={() => handleReaction(video.id, 'fun')}>Gracioso {reactions.fun}</button>
              </div>
              <CommentBox onSubmit={(text) => handleComment(video.id, text)} />
              {comments.length > 0 && (
                <div className="comment-list">
                  {comments.map((comment, idx) => (
                    <div key={`${video.id}-${idx}`} className="comment-item">{comment}</div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}

function CommentBox({ onSubmit }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleSend = () => {
    const words = countWords(text);
    if (words > 30) {
      setError('Maximo 30 palabras.');
      return;
    }
    if (!text.trim()) return;
    setError('');
    onSubmit(text);
    setText('');
  };

  return (
    <div className="comment-box">
      <input
        type="text"
        value={text}
        placeholder="Agregar comentario corto"
        onChange={(e) => setText(e.target.value)}
      />
      <button type="button" onClick={handleSend}>Enviar</button>
      {error && <span className="comment-error">{error}</span>}
    </div>
  );
}
