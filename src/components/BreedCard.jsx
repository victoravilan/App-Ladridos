
export default function BreedCard({ breed }) {
  const category = (breed.size?.category || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

  const sizeLabel = {
    pequeno: 'Pequeno',
    mediano: 'Mediano',
    grande: 'Grande',
  };

  const energyLabel = {
    bajo: 'Baja',
    moderado: 'Moderada',
    alto: 'Alta',
    'muy alto': 'Muy alta',
  };

  const sizeText = sizeLabel[category] || breed.size?.category || 'N/D';
  const energyText = energyLabel[breed.exercise_needs] || breed.exercise_needs || 'N/D';

  // Use the image_url from the breed data, or an empty string if not available.
  const imageUrl = breed.image_url || '';

  return (
    <div className="breed-card">
      <img
        src={imageUrl}
        alt={`Foto de un ${breed.name}`}
        className="breed-card-image"
        // If the imageUrl is invalid or empty, fall back to a default logo.
        onError={(e) => {
          e.target.onerror = null; // Prevent infinite loops
          e.target.src = '/images/logo2%20ladridos.png';
        }}
      />
      <div className="breed-meta">
        <span className="breed-tag">{sizeText}</span>
        <span className="breed-tag breed-tag-energy">{energyText}</span>
      </div>
      <h3 className="breed-title">{breed.name}</h3>
      <p className="breed-row"><strong>Origen:</strong> {breed.origin}</p>
    </div>
  );
}
