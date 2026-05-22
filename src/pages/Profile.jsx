import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, storage } from '../firebase';
import { collection, query, orderBy, getDocs, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import breedsData from '../data/breeds';

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB for photos
const MAX_VIDEO_SIZE = 5 * 1024 * 1024; // 5 MB for videos

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function Profile() {
  const { currentUser, updateDogProfile, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const dogPhotoRef = useRef(null);
  const userPhotoRef = useRef(null);

  const [formState, setFormState] = useState({
    note: '',
    topic: '',
    breedQuery: '',
    file: null,
  });
  
  const [userForm, setUserForm] = useState({
    secretKey: '********'
  });

  const [dogForm, setDogForm] = useState({
    name: '',
    breed: '',
    birthMonth: '',
    birthYear: '',
  });

  const [error, setError] = useState('');
  const [userUploads, setUserUploads] = useState([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/auth');
    } else {
      if (currentUser.dogProfile) {
        setDogForm({
          name: currentUser.dogProfile.name || '',
          breed: currentUser.dogProfile.breed || '',
          birthMonth: currentUser.dogProfile.birthMonth || '',
          birthYear: currentUser.dogProfile.birthYear || '',
        });
        if (currentUser.dogProfile.secretKey) {
          setUserForm({ secretKey: currentUser.dogProfile.secretKey });
        }
      }
      loadUserVideos();
    }
  }, [currentUser, navigate]);

  const loadUserVideos = async () => {
    if (!currentUser) return;
    try {
      const q = query(
        collection(db, 'videos'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const videos = [];
      querySnapshot.forEach((doc) => {
        const videoData = { id: doc.id, ...doc.data() };
        if (videoData.authorId === currentUser.id) {
          videos.push(videoData);
        }
      });
      setUserUploads(videos);
    } catch (err) {
      console.error('Failed to load videos:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({...prev, [name]: value}));
  };

  const handleDogInputChange = (e) => {
    const { name, value } = e.target;
    setDogForm(prev => ({...prev, [name]: value}));
  };

  const handleUserInputChange = (e) => {
    const { name, value } = e.target;
    setUserForm(prev => ({...prev, [name]: value}));
  };

  const handleDogPhotoChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > MAX_PHOTO_SIZE) {
      setError('La foto no puede superar 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateDogProfile({ dogPhoto: reader.result });
      showSuccessMessage();
    };
    reader.readAsDataURL(selected);
  };

  const handleUserPhotoChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > MAX_PHOTO_SIZE) {
      setError('La foto no puede superar 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateDogProfile({ userPhoto: reader.result });
      showSuccessMessage();
    };
    reader.readAsDataURL(selected);
  };

  const showSuccessMessage = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveAll = (e) => {
    e.preventDefault();
    updateDogProfile({ ...dogForm, secretKey: userForm.secretKey });
    showSuccessMessage();
    window.dispatchEvent(new Event('userProfileUpdated'));
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > MAX_VIDEO_SIZE) {
      setError('El video no puede superar 5 MB.');
      setFormState(prev => ({...prev, file: null}));
      e.target.value = '';
      return;
    }

    setError('');
    setFormState(prev => ({...prev, file: selected}));
  };

  const handleSubmitVideo = async (e) => {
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

    setUploading(true);
    try {
      const videoRef = ref(storage, `videos/${currentUser.id}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(videoRef, file);
      const videoUrl = await getDownloadURL(snapshot);

      const newVideo = {
        src: videoUrl,
        caption: note.trim() || 'Sin comentario',
        topic: topic.trim(),
        breed: breedQuery.trim() || dogForm.breed,
        author: currentUser.name,
        authorId: currentUser.id,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'videos'), newVideo);
      
      const videoWithId = { id: docRef.id, ...newVideo };
      setUserUploads(prev => [videoWithId, ...prev]);
      setFormState({ note: '', topic: '', breedQuery: '', file: null });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      window.dispatchEvent(new Event('userVideosUpdated'));
      setUploading(false);
      showSuccessMessage();
    } catch (err) {
      console.error('Error uploading video:', err);
      setError('Error al subir el video. Inténtalo de nuevo.');
      setUploading(false);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-[#fdfaf6] pb-24 animate-fade-in">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            Mi <span className="text-[#c26a2e]">Perfil</span>
          </h1>
          <button 
            onClick={() => { logout(); navigate('/auth'); }}
            className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors bg-red-50 px-4 py-2 rounded-full"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Notificaciones */}
        {saveSuccess && (
          <div className="mb-6 bg-green-50 text-green-800 border border-green-200 px-4 py-3 rounded-2xl flex items-center shadow-sm animate-fade-in">
            <span className="material-symbols-rounded mr-2">check_circle</span>
            <p className="font-medium text-sm">Cambios guardados correctamente.</p>
          </div>
        )}
        
        {error && (
          <div className="mb-6 bg-red-50 text-red-800 border border-red-200 px-4 py-3 rounded-2xl flex items-center shadow-sm animate-fade-in">
            <span className="material-symbols-rounded mr-2">error</span>
            <p className="font-medium text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSaveAll} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Tarjeta de Usuario */}
            <section className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 md:p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform duration-500"></div>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-gray-100 to-gray-200 border-4 border-white shadow-md overflow-hidden">
                    {currentUser.dogProfile?.userPhoto ? (
                      <img src={currentUser.dogProfile.userPhoto} alt="Usuario" className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-rounded text-4xl text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">person</span>
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 bg-[#c26a2e] text-white p-2 rounded-full cursor-pointer shadow-lg hover:scale-105 transition-transform">
                    <span className="material-symbols-rounded text-sm block">edit</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleUserPhotoChange} />
                  </label>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{currentUser.name}</h2>
                  <p className="text-gray-500 text-sm font-medium">Humano</p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Clave Secreta</label>
                  <div className="relative">
                    <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-[20px]">key</span>
                    <input
                      type="password"
                      name="secretKey"
                      value={userForm.secretKey}
                      onChange={handleUserInputChange}
                      className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl text-gray-900 focus:bg-white focus:border-[#c26a2e] focus:ring-2 focus:ring-[#c26a2e]/20 transition-all sm:text-sm outline-none"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Usada para verificar tu identidad y permisos en la app.</p>
                </div>
              </div>
            </section>

            {/* Tarjeta de Perro */}
            <section className="bg-gradient-to-br from-[#c26a2e] to-[#a05220] rounded-[2rem] shadow-lg p-6 md:p-8 text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 mix-blend-overlay rounded-full blur-xl group-hover:scale-110 transition-transform duration-700"></div>
              
              <div className="flex items-center gap-6 mb-8 relative z-10">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-white/20 border-4 border-white/30 shadow-md overflow-hidden backdrop-blur-sm">
                    {currentUser.dogProfile?.dogPhoto ? (
                      <img src={currentUser.dogProfile.dogPhoto} alt="Perro" className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-rounded text-4xl text-white/70 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">pets</span>
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 bg-white text-[#c26a2e] p-2 rounded-full cursor-pointer shadow-lg hover:scale-105 transition-transform">
                    <span className="material-symbols-rounded text-sm block">edit</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleDogPhotoChange} />
                  </label>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{dogForm.name || 'Mi Perro'}</h2>
                  <p className="text-[#fad4be] text-sm font-medium">Compañero Canino</p>
                </div>
              </div>

              <div className="space-y-5 relative z-10">
                <div>
                  <label className="block text-sm font-bold text-white/90 mb-1">Nombre</label>
                  <input
                    type="text"
                    name="name"
                    value={dogForm.name}
                    onChange={handleDogInputChange}
                    placeholder="Ej. Firulais"
                    className="block w-full px-4 py-3 bg-black/10 border border-transparent rounded-xl text-white placeholder-white/50 focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 transition-all sm:text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-white/90 mb-1">Raza</label>
                  <input
                    type="text"
                    name="breed"
                    list="breed-names"
                    value={dogForm.breed}
                    onChange={handleDogInputChange}
                    placeholder="Busca o escribe una raza"
                    className="block w-full px-4 py-3 bg-black/10 border border-transparent rounded-xl text-white placeholder-white/50 focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 transition-all sm:text-sm outline-none"
                  />
                  <datalist id="breed-names">
                    {breedsData.map(b => (
                      <option key={b.id} value={b.name} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-white/90 mb-1">Mes Nac.</label>
                    <select
                      name="birthMonth"
                      value={dogForm.birthMonth}
                      onChange={handleDogInputChange}
                      className="block w-full px-4 py-3 bg-black/10 border border-transparent rounded-xl text-white appearance-none focus:bg-white focus:text-gray-900 transition-all sm:text-sm outline-none"
                    >
                      <option value="" className="text-gray-900">Selecciona</option>
                      {[...Array(12)].map((_, i) => (
                        <option key={i+1} value={i+1} className="text-gray-900">{i+1}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-white/90 mb-1">Año Nac.</label>
                    <input
                      type="number"
                      name="birthYear"
                      min="2000"
                      max={new Date().getFullYear()}
                      value={dogForm.birthYear}
                      onChange={handleDogInputChange}
                      placeholder="Ej. 2020"
                      className="block w-full px-4 py-3 bg-black/10 border border-transparent rounded-xl text-white placeholder-white/50 focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 transition-all sm:text-sm outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit" 
              className="bg-[#c26a2e] text-white px-8 py-3 rounded-2xl font-bold shadow-md shadow-[#c26a2e]/30 hover:bg-[#a05220] transition-colors flex items-center"
            >
              <span className="material-symbols-rounded mr-2">save</span>
              Guardar Perfiles
            </button>
          </div>
        </form>

        <hr className="my-12 border-gray-200" />

        {/* Sección de Videos */}
        <section className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 md:p-8 mb-12">
          <div className="mb-8">
            <span className="inline-flex items-center justify-center p-3 bg-[#e8f0fe] text-[#1c4587] rounded-xl mb-4">
              <span className="material-symbols-rounded">video_camera_front</span>
            </span>
            <h2 className="text-2xl font-bold text-gray-900">Compartir Video</h2>
            <p className="text-gray-500 mt-1">Sube momentos divertidos de tu perro a la comunidad de Ladridos.</p>
          </div>

          <form onSubmit={handleSubmitVideo} className="space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Título o Tema <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="topic"
                value={formState.topic}
                onChange={handleInputChange}
                placeholder="Ej. Mi perro aprendiendo trucos"
                className="block w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl text-gray-900 focus:bg-white focus:border-[#1c4587] focus:ring-2 focus:ring-[#1c4587]/20 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Comentario (opcional, máx. 30 palabras)</label>
              <textarea
                name="note"
                value={formState.note}
                onChange={handleInputChange}
                placeholder="Cuéntanos algo sobre el video..."
                rows="3"
                className="block w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl text-gray-900 focus:bg-white focus:border-[#1c4587] focus:ring-2 focus:ring-[#1c4587]/20 transition-all outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Raza del perro (opcional)</label>
              <input
                type="text"
                name="breedQuery"
                value={formState.breedQuery}
                onChange={handleInputChange}
                placeholder={dogForm.breed || "Ej. Golden Retriever"}
                className="block w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl text-gray-900 focus:bg-white focus:border-[#1c4587] focus:ring-2 focus:ring-[#1c4587]/20 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Archivo de Video (máx. 5 MB) <span className="text-red-500">*</span></label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:bg-gray-50 transition-colors">
                <div className="space-y-1 text-center">
                  <span className="material-symbols-rounded text-4xl text-gray-400">cloud_upload</span>
                  <div className="flex text-sm text-gray-600 justify-center">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-[#1c4587] hover:text-[#112a52] focus-within:outline-none">
                      <span>Sube un archivo</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    <p className="pl-1">o arrastra y suelta</p>
                  </div>
                  <p className="text-xs text-gray-500">MP4, WebM o MOV hasta 5MB</p>
                  {formState.file && (
                    <p className="text-sm text-green-600 font-medium mt-2 bg-green-50 py-1 px-3 rounded-full inline-block">
                      {formState.file.name} seleccionado
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={uploading}
              className={`w-full sm:w-auto px-8 py-3 rounded-2xl font-bold transition-all shadow-md flex items-center justify-center ${
                uploading 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-[#1c4587] text-white shadow-[#1c4587]/30 hover:bg-[#112a52]'
              }`}
            >
              {uploading ? (
                <>
                  <span className="material-symbols-rounded animate-spin mr-2">sync</span>
                  Subiendo...
                </>
              ) : (
                <>
                  <span className="material-symbols-rounded mr-2">upload</span>
                  Publicar Video
                </>
              )}
            </button>
          </form>
        </section>

        {/* Listado de Videos Subidos */}
        {userUploads.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold text-gray-900 mb-6 px-2">Mis Videos Publicados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {userUploads.map(video => (
                <div key={video.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
                  <div className="aspect-video bg-gray-900 relative">
                    <video 
                      src={video.src} 
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-transparent transition-colors">
                      <span className="material-symbols-rounded text-white text-4xl opacity-80 shadow-sm">play_circle</span>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-bold text-gray-900 line-clamp-1 mb-1">{video.topic}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3 flex-1">{video.caption}</p>
                    <div className="flex justify-between items-center text-xs text-gray-400 mt-auto">
                      <span className="flex items-center">
                        <span className="material-symbols-rounded text-[14px] mr-1">pets</span>
                        {video.breed || 'Sin raza'}
                      </span>
                      <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}
