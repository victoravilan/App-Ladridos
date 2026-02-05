import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import breedsData from '../assets/breeds.json';

const USER_VIDEOS_KEY = 'ladridos_user_videos';
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function loadAllUserVideos() {
  const raw = localStorage.getItem(USER_VIDEOS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveAllUserVideos(videos) {
  localStorage.setItem(USER_VIDEOS_KEY, JSON.stringify(videos));
}

export default function Profile() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [formState, setFormState] = useState({
    note: '',
    topic: '',
    breedQuery: '',
    file: null,
  });
  const [error, setError] = useState('');
  const [userUploads, setUserUploads] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      navigate('/auth');
    } else {
      const allVideos = loadAllUserVideos();
      setUserUploads(allVideos.filter(v => v.authorId === currentUser.id));
    }
  }, [currentUser, navigate]);
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({...prev, [name]: value}));
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > MAX_SIZE) {
      setError('El video no puede superar 5 MB.');
      setFormState(prev => ({...prev, file: null}));
      e.target.value = ''; // Reset file input
      return;
    }

    setError('');
    setFormState(prev => ({...prev, file: selected}));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const { file, topic, note, breedQuery } = formState;

    if (!topic.trim()) {
      setError('Agrega un tema para el video.');
      return;
    }
    if (!file) {
      setError('Selecciona un archivo de video.');
      return;
    }
    if (countWords(note) > 30) {
      setError('El comentario no debe exceder las 30 palabras.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const newVideo = {
        id: `user-${Date.now()}`,
        src: reader.result,
        caption: note.trim() || 'Sin comentario',
        topic: topic.trim(),
        breed: breedQuery.trim(),
        author: currentUser.name,
        authorId: currentUser.id, // Link video to user
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const allVideos = loadAllUserVideos();
      const nextVideos = [newVideo, ...allVideos];
      saveAllUserVideos(nextVideos);

      // Update local state and reset form
      setUserUploads(prev => [newVideo, ...prev]);
      setFormState({ note: '', topic: '', breedQuery: '', file: null });
      document.querySelector('input[type="file"]').value = ''; // Reset file input
    };
    reader.readAsDataURL(file);
  };

  if (!currentUser) {
    // This will be brief as the useEffect hook will navigate away
    return <p>Redirigiendo a la página de inicio de sesión...</p>;
  }

  return (
    <div className="profile-page">
      <section className="profile-card">
        <h1>Mi Perfil</h1>
        <p className="profile-copy">
          Bienvenido, {currentUser.name}. Comparte un video de tu perro.
        </p>

        <form className="upload-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            Tema del video (obligatorio)
            <input
              type="text"
              name="topic"
              value={formState.topic}
              onChange={handleInputChange}
              placeholder="Ej. ¡Paseo al parque!"
            />
          </label>

          <label className="auth-field">
            Raza del perro (opcional)
            <input
              type="text"
              name="breedQuery"
              list="breed-names"
              value={formState.breedQuery}
              onChange={handleInputChange}
              placeholder="Busca una raza"
            />
          </label>
          <datalist id="breed-names">
            {breedsData.map(b => (
              <option key={b.id} value={b.name} />
            ))}
          </datalist>

          <label className="auth-field">
            Comentario (máximo 30 palabras)
            <textarea
              name="note"
              rows="3"
              value={formState.note}
              onChange={handleInputChange}
              placeholder="Un comentario breve sobre el video"
            />
          </label>

          <label className="auth-field">
            Video (máximo 5 MB)
            <input type="file" name="file" accept="video/*" onChange={handleFileChange} />
          </label>

          <p className="upload-hint">{Math.max(0, 30 - countWords(formState.note))} palabras restantes</p>
          {error && <p className="upload-error">{error}</p>}

          <button type="submit" className="upload-submit">Compartir Video</button>
        </form>
      </section>

      <section className="profile-videos">
        <h2>Mis Videos Subidos</h2>
        {userUploads.length === 0 && <p>Aún no has subido ningún video.</p>}
        <div className="video-feed">
          {userUploads.map(video => (
            <article key={video.id} className="video-card">
              <p className="video-caption">{video.topic}</p>
              {video.breed && <p className="video-meta">Raza: {video.breed}</p>}
              <video className="video-player" src={video.src} controls preload="metadata" />
              <p className="video-meta">{video.caption}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
