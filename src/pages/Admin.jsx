import { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!title || !excerpt || !content) {
      setError('Título, extracto y contenido son obligatorios.');
      setLoading(false);
      return;
    }

    try {
      const docRef = await addDoc(collection(db, 'posts'), {
        title,
        excerpt,
        content,
        imageUrl,
        createdAt: new Date()
      });
      setSuccess(`¡Artículo publicado con éxito! ID: ${docRef.id}`);
      // Clear form
      setTitle('');
      setExcerpt('');
      setContent('');
      setImageUrl('');
    } catch (e) {
      console.error("Error adding document: ", e);
      setError('Error al publicar el artículo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <h2>Publicar Nuevo Artículo</h2>
      <form onSubmit={handleSubmit} className="admin-form">
        <div className="form-group">
          <label htmlFor="title">Título</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="imageUrl">URL de la Imagen (Opcional)</label>
          <input
            id="imageUrl"
            type="text"
            placeholder="/images/blog/nombre-imagen.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="excerpt">Extracto</label>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            required
            rows="3"
          />
        </div>
        <div className="form-group">
          <label htmlFor="content">Contenido (en formato Markdown)</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows="15"
          />
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Publicando...' : 'Publicar Artículo'}
        </button>
      </form>
    </div>
  );
}
