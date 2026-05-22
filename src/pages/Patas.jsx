import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import PostCard from '../components/PostCard';

// Local fallback data
const localPosts = [
  {
    id: 'consejos-de-alimentacion',
    title: 'Consejos de Alimentación para un Perro Sano y Feliz',
    excerpt: 'Descubre los mejores consejos para asegurar una dieta balanceada y nutritiva para tu compañero canino. Desde la elección del alimento hasta las porciones adecuadas, te guiamos en cada paso.',
    imageUrl: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'entrenamiento-clima-y-razas',
    title: 'Entrenamiento Canino: Adaptándolo al Clima y la Raza',
    excerpt: 'No todos los perros son iguales, y su entrenamiento tampoco debería serlo. Aprende a adaptar las técnicas de entrenamiento según el clima y las características innatas de cada raza.',
    imageUrl: 'https://images.unsplash.com/photo-1537151608804-ea2f1fa51139?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'educacion-canina-positiva',
    title: 'La Guía Completa de Educación Canina en Positivo',
    excerpt: 'La educación en positivo es la clave para un vínculo fuerte y una convivencia armoniosa. Te enseñamos las bases y técnicas avanzadas para educar a tu perro con respeto y eficacia.',
    imageUrl: 'https://images.unsplash.com/photo-1601758177266-bc599de87707?auto=format&fit=crop&q=80&w=800'
  }
];

export default function Patas() {
  const [displayPosts, setDisplayPosts] = useState(localPosts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const postsCollection = collection(db, 'posts');
        const postSnapshot = await getDocs(postsCollection);
        if (postSnapshot.empty) {
          console.log("No posts found in Firestore, using local fallback.");
          setDisplayPosts(localPosts);
        } else {
          const firebasePosts = postSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setDisplayPosts(firebasePosts);
        }
      } catch (error) {
        console.error("Error fetching posts from Firestore, using local fallback:", error);
        setDisplayPosts(localPosts);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="pb-24 animate-fade-in bg-[#fdfaf6] min-h-screen">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-center">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            Blog <span className="text-[#c26a2e]">Patas</span>
          </h1>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#c26a2e] to-[#a5541f] p-8 md:p-16 text-white rounded-b-[3rem] shadow-lg mb-12 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-5 mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-white opacity-5 mix-blend-overlay"></div>
        
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <span className="material-symbols-rounded text-5xl mb-4 opacity-80">menu_book</span>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">Cuidado y Noticias</h2>
          <p className="text-[#ffe7d2] text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Consejos, historias y todo lo que necesitas saber para cuidar de tu mejor amigo.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900">Últimos artículos</h3>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl h-[400px] animate-pulse border border-gray-100">
                <div className="h-48 bg-gray-200 rounded-t-3xl"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayPosts.map(post => (
              <Link to={`/patas/${post.id}`} key={post.id} className="block outline-none focus:ring-2 focus:ring-[#c26a2e] focus:ring-offset-2 rounded-3xl h-full">
                <PostCard post={post} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
