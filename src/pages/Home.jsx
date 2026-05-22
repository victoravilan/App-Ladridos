import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import demoVideos from '../data/demoVideos';
import AdBanner from '../components/banner/AdBanner';

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function Home() {
  const [reactionMap, setReactionMap] = useState(() => {
    try {
      const raw = localStorage.getItem('ladridos_reactions');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [commentMap, setCommentMap] = useState(() => {
    try {
      const raw = localStorage.getItem('ladridos_comments');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [userVideos, setUserVideos] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchBreed, setSearchBreed] = useState('');
  const [searchDate, setSearchDate] = useState('');

  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { userId } = useParams();

  const isViewingUserProfile = !!userId;
  const isCurrentUserProfile = isViewingUserProfile && currentUser && userId === currentUser.id;

  // Filter and sort videos
  const filteredAndSortedVideos = () => {
    let videos = [...userVideos];
    
    // If viewing a specific user's profile, filter by that user
    if (isViewingUserProfile) {
      videos = videos.filter(v => v.authorId === userId);
    } else {
      // On main page: current user's videos first (recent first), then others (recent first)
      const myVideos = currentUser ? videos.filter(v => v.authorId === currentUser.id) : [];
      const otherVideos = currentUser ? videos.filter(v => v.authorId !== currentUser.id) : videos;
      
      myVideos.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      otherVideos.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      
      videos = [...myVideos, ...otherVideos];
    }

    // Apply search filters
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      videos = videos.filter(v => 
        v.topic?.toLowerCase().includes(q) ||
        v.caption?.toLowerCase().includes(q) ||
        v.breed?.toLowerCase().includes(q)
      );
    }

    if (searchBreed) {
      const b = searchBreed.toLowerCase();
      videos = videos.filter(v => v.breed?.toLowerCase().includes(b));
    }

    if (searchDate) {
      videos = videos.filter(v => v.createdAt?.startsWith(searchDate));
    }

    return videos;
  };

  const displayVideos = filteredAndSortedVideos();

  // Include demo videos on main page (not when viewing specific user profile)
  const finalVideos = isViewingUserProfile ? displayVideos : [...displayVideos, ...demoVideos];

  useEffect(() => {
    try {
      localStorage.setItem('ladridos_reactions', JSON.stringify(reactionMap));
    } catch (error) {
      console.error('Failed to save reactions:', error);
    }
  }, [reactionMap]);

  useEffect(() => {
    try {
      localStorage.setItem('ladridos_comments', JSON.stringify(commentMap));
    } catch (error) {
      console.error('Failed to save comments:', error);
    }
  }, [commentMap]);

  useEffect(() => {
    // Load all users
    const loadUsers = async () => {
      try {
        const usersData = localStorage.getItem('ladridos_users');
        if (usersData) {
          setAllUsers(JSON.parse(usersData) || []);
        }
      } catch (err) {
        console.error('Failed to load users:', err);
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    // Load user videos from Firestore
    const loadUserVideos = async () => {
      try {
        const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const videos = [];
        querySnapshot.forEach((doc) => {
          videos.push({ id: doc.id, ...doc.data() });
        });
        setUserVideos(videos);
      } catch (err) {
        console.error('Failed to load videos from Firebase:', err);
      }
    };
    loadUserVideos();

    // Listen for video updates
    const handleVideoUpdate = () => {
      loadUserVideos();
    };
    window.addEventListener('userVideosUpdated', handleVideoUpdate);
    return () => {
      window.removeEventListener('userVideosUpdated', handleVideoUpdate);
    };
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

  const handleLogout = () => {
    if (window.confirm('¿Seguro que quieres salir?')) {
      localStorage.removeItem('ladridos_current_user');
      navigate('/auth');
      window.location.reload();
    }
  };

  const getUserProfile = (authorId) => {
    if (!authorId) return null;
    return allUsers.find(u => u.id === authorId) || null;
  };

  const currentUserProfile = currentUser ? getUserProfile(currentUser.id) : null;

  return (
    <div className="home bg-background min-h-screen">
      <header className="home-header px-4 py-2 flex flex-col md:flex-row justify-between items-center bg-white border-b border-[#eadbc8] shadow-sm sticky top-0 z-50 gap-2">
        <img src="/images/logo%20ladridos.png" alt="Ladridos" className="h-10 md:h-12 flex-shrink-0" />
        
        {/* Search bar */}
        <div className="w-full md:flex-1 md:max-w-xl">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Buscar por título, tema o raza..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 rounded-full border-2 border-white/30 bg-white/20 text-white placeholder-white/70 focus:bg-white focus:text-gray-800 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Raza"
              value={searchBreed}
              onChange={(e) => setSearchBreed(e.target.value)}
              className="hidden lg:block px-3 py-1 rounded-full border border-gray-300 focus:border-[#c26a2e] outline-none w-32"
            /> 
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2 md:mt-0">
          {currentUser ? (
            <>
              {/* User profile preview in header */}
              <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                {currentUserProfile?.userPhoto && (
                  <img src={currentUserProfile.userPhoto} alt="Usuario" className="w-8 h-8 rounded-full border-2 border-white" />
                )}
                {currentUserProfile?.dogPhoto && (
                  <img src={currentUserProfile.dogPhoto} alt="Perro" className="w-8 h-8 rounded-full border-2 border-white" />
                )}
                <div className="text-white text-sm">
                  <div className="font-bold">{currentUser.name}</div>
                  {currentUserProfile?.name && (
                    <div className="text-xs">{currentUserProfile.name}</div>
                  )}
                </div>
              </div>
              
              {/* Edit profile / Logout */}
              {isCurrentUserProfile || !isViewingUserProfile ? (
                <>
                  <Link
                    to="/perfil"
                    className="bg-white text-[#c26a2e] px-3 py-1 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors"
                  >
                    Editar Datos
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="bg-white text-[#c26a2e] px-3 py-1 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors"
                  >
                    Salir
                  </button>
                </>
              ) : (
                <Link
                  to={`/usuario/${userId}`}
                  className="bg-white text-[#c26a2e] px-3 py-1 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors"
                >
                  Ver Perfil
                </Link>
              )}
            </>
          ) : (
            <Link to="/auth" className="text-white font-bold hover:underline">Entrar</Link>
          )}
        </div>
      </header>

      {/* Banner Demo Anunciantes - Integrado en el flujo del diseño original */}
      <div className="max-w-4xl mx-auto px-4 mt-4 mb-4">
        <AdBanner />
      </div>

      <section className="home-hero bg-gradient-to-br from-[#fb9523] to-[#ef6c00] p-8 md:p-12 text-white rounded-b-[3rem] shadow-xl">
        <h1 className="text-4xl font-black mb-2">Historias reales, <br/>latidos perrunos.</h1>
        <p className="opacity-90 mb-6 text-lg">Mira los últimos videos y explora la Caninoteca.</p>
        <div className="flex flex-wrap gap-4">
          <Link className="bg-[#2e1a00] text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-[#3d2400] transition-colors" to="/caninoteca">Explorar Razas</Link>
          {currentUser && (
            <Link className="bg-white text-[#ef6c00] px-6 py-3 rounded-full font-bold shadow-md hover:bg-gray-100 transition-colors" to="/perfil">Mi Perfil</Link>
          )}
        </div>
      </section>

      <section className="video-feed max-w-2xl mx-auto p-4 pb-32">
        {finalVideos.length === 0 ? (
          <p className="text-center text-gray-500 mt-8">No se encontraron videos.</p>
        ) : (
          finalVideos.map(video => {
            const reactions = reactionMap[video.id] || { like: 0, love: 0, sad: 0, fun: 0 };
            const comments = commentMap[video.id] || [];
            const authorProfile = video.authorId ? getUserProfile(video.authorId) : null;
            const dogPhoto = authorProfile?.dogProfile?.dogPhoto || null;
            const userPhoto = authorProfile?.dogProfile?.userPhoto || null;
            const isMyVideo = currentUser && video.authorId === currentUser.id;

            return (
              <article key={video.id} className="video-card">
                {/* Profile header for all user-uploaded videos */}
                {video.authorId && (authorProfile || video.author) && (
                  <div className="video-profile-header">
                    <div className="video-profile-info">
                      <div className="video-profile-photos">
                        {userPhoto && (
                          <img src={userPhoto} alt="Usuario" className="video-profile-photo user-photo" />
                        )}
                        {dogPhoto && (
                          <img src={dogPhoto} alt="Perro" className="video-profile-photo dog-photo" />
                        )}
                      </div>
                      <div className="video-profile-text">
                        <span className="video-author">{video.author || authorProfile?.name || 'Usuario'}</span>
                        {video.breed && (
                          <span className="video-breed">{video.breed}</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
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
          })
        )}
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
