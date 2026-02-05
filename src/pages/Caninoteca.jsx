import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import breedsData from '../assets/breeds.json';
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
    <div className="caninoteca">
      <section className="caninoteca-hero">
        <div>
          <p className="eyebrow">Caninoteca</p>
          <h1>Explora razas con calma</h1>
          <p className="hero-copy">
            Cada visita te muestra una raza al azar y te permite buscar en nuestro catálogo completo.
          </p>
          <button
            type="button"
            className="hero-action"
            onClick={() => setRandomBreed(pickRandomBreed())}
          >
            Mostrar otra raza
          </button>
        </div>

        <div className="caninoteca-random">
          <p className="random-label">Raza aleatoria</p>
          <Link to={`/raza/${randomBreed.id}`} className="random-card-link">
            <BreedCard breed={randomBreed} />
          </Link>
        </div>
      </section>

      <section className="caninoteca-search">
        <label htmlFor="breed-search" className="search-label">
          Buscar por nombre
        </label>
        <input
          id="breed-search"
          className="search-input"
          type="text"
          placeholder="Ej. Golden Retriever"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </section>

      {query.trim() && (
        <section className="caninoteca-results">
          {filteredBreeds.length > 0 ? (
            <div className="results-grid">
              {filteredBreeds.map(breed => (
                <Link to={`/raza/${breed.id}`} key={breed.id} className="result-card-link">
                  <BreedCard breed={breed} />
                </Link>
              ))}
            </div>
          ) : (
            <p>No se encontraron razas que coincidan con tu búsqueda.</p>
          )}
        </section>
      )}
    </div>
  );
}
