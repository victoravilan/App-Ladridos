import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import breedsData from '../assets/breeds.json';

export default function BreedDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [breed, setBreed] = useState(null);

  useEffect(() => {
    const found = breedsData.find(b => b.id === id);
    if (!found) {
      navigate('/');
      return;
    }
    setBreed(found);
  }, [id, navigate]);

  if (!breed) return <div>Cargando...</div>;

  const imageSrc = breed.image_url || '/images/logo%20ladridos.png';

  return (
    <div className="breed-detail">
      <button onClick={() => navigate(-1)} className="back-button">Volver</button>

      <div className="breed-hero">
        <img src={imageSrc} alt={breed.name} className="breed-photo" />
        <div>
          <h1>{breed.name}</h1>
          <p><strong>Origen:</strong> {breed.origin}</p>
        </div>
      </div>

      <div className="stats">
        <p>Tamano: {breed.size.category}</p>
        <p>Energia: {breed.exercise_needs}</p>
        <p>Cuidado: {breed.grooming}</p>
        <p>Ninos: {breed.good_with_children ? 'Si' : 'No'}</p>
      </div>

      <h2>Temperamento</h2>
      <p>{breed.temperament.join(', ')}</p>

      <h2>Historia</h2>
      <p>{breed.history}</p>

      {breed.ethical_alerts.length > 0 && (
        <div className="ethical-alert">
          <strong>Advertencia etica:</strong> {breed.ethical_alerts.join(' ')}
        </div>
      )}

      <h2>Salud</h2>
      <p>Problemas comunes: {breed.health_issues.join(', ')}</p>
      <p>Esperanza de vida: {breed.life_expectancy_years[0]}-{breed.life_expectancy_years[1]} anos</p>
    </div>
  );
}
