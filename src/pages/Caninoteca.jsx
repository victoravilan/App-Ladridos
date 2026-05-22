import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import breedsData from '../data/breeds';
import BreedCard from '../components/BreedCard';

function pickRandomBreed() {
  const index = Math.floor(Math.random() * breedsData.length);
  return breedsData[index];
}

export default function Caninoteca() {
  const [randomBreed, setRandomBreed] = useState(() => pickRandomBreed());
  const [query, setQuery] = useState('');

  const filteredBreeds = useMemo(() => {
    if (!query.trim()) {
      return [];
    }
    const lowerCaseQuery = query.toLowerCase();
    return breedsData.filter(breed =>
      breed.name.toLowerCase().includes(lowerCaseQuery)
    );
  }, [query]);

  return (
    <div className="min-h-screen bg-[#fdfaf6] pb-24 animate-fade-in">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-center">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            La <span className="text-[#c26a2e]">Caninoteca</span>
          </h1>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#c26a2e] to-[#a5541f] p-8 md:p-16 text-white rounded-b-[3rem] shadow-lg mb-12 relative overflow-hidden flex flex-col lg:flex-row items-center gap-12 max-w-7xl mx-auto">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white opacity-5 mix-blend-overlay blur-xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white opacity-5 mix-blend-overlay blur-lg"></div>
        
        <div className="flex-1 text-center lg:text-left z-10">
          <span className="inline-block bg-[#ffe7d2] text-[#c26a2e] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-6">
            Catálogo Global
          </span>
          <h2 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight leading-tight">Explora más de 380 Razas</h2>
          <p className="text-[#ffe7d2] text-lg md:text-xl font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
            Descubre orígenes, cuidados, y características de cada compañero canino.
          </p>
          <button
            type="button"
            className="inline-flex items-center bg-white text-[#c26a2e] px-6 py-3 rounded-full font-bold hover:bg-gray-50 transition-colors shadow-md"
            onClick={() => setRandomBreed(pickRandomBreed())}
          >
            <span className="material-symbols-rounded mr-2">shuffle</span>
            Mostrar raza aleatoria
          </button>
        </div>

        <div className="flex-1 w-full max-w-sm z-10">
          <div className="bg-white/10 p-2 rounded-[2rem] backdrop-blur-md border border-white/20">
            <p className="text-center text-sm font-bold uppercase tracking-widest text-white/90 mb-3 pt-2">Raza del Día</p>
            <Link to={`/raza/${randomBreed.id}`} className="block focus:outline-none focus:ring-4 focus:ring-white/50 rounded-3xl">
              <BreedCard breed={randomBreed} />
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 mb-16">
        <label htmlFor="breed-search" className="block text-xl font-bold text-gray-900 mb-4 text-center">
          Encuentra a tu perro ideal
        </label>
        <div className="relative group max-w-2xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <span className="material-symbols-rounded text-gray-400 group-focus-within:text-[#c26a2e] transition-colors text-2xl">search</span>
          </div>
          <input
            id="breed-search"
            className="block w-full pl-12 pr-4 py-4 border-2 border-gray-100 rounded-2xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-0 focus:border-[#c26a2e] focus:shadow-lg transition-all duration-300 text-lg"
            type="text"
            placeholder="Ej. Labrador, Beagle, Bulldog..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            list="breed-suggestions"
            autoComplete="off"
          />
          <datalist id="breed-suggestions">
            {breedsData.slice(0, 100).map(breed => (
              <option key={breed.id} value={breed.name} />
            ))}
          </datalist>
        </div>
        {query && filteredBreeds.length === 0 && (
          <p className="mt-6 text-center text-gray-500 font-medium bg-white p-4 rounded-xl shadow-sm max-w-md mx-auto border border-gray-100">
            No se encontraron razas con "<span className="text-gray-800">{query}</span>"
          </p>
        )}
      </section>

      {query.trim() && filteredBreeds.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-gray-900">
              Resultados ({filteredBreeds.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBreeds.map(breed => (
              <Link to={`/raza/${breed.id}`} key={breed.id} className="block outline-none focus:ring-2 focus:ring-[#c26a2e] focus:ring-offset-2 rounded-3xl h-full">
                <BreedCard breed={breed} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
