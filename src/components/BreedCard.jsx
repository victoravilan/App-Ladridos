export default function BreedCard({ breed }) {
  const category = (breed.size?.category || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

  const sizeLabel = {
    pequeno: 'Pequeño',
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

  const imageUrl = breed.image_url || '';
  const aestheticPlaceholder = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800';

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full">
      <div className="aspect-[4/3] overflow-hidden bg-gray-100 relative">
        <img
          src={imageUrl || aestheticPlaceholder}
          alt={`Foto de un ${breed.name}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            if (e.target.src !== aestheticPlaceholder) {
              e.target.onerror = null;
              e.target.src = aestheticPlaceholder;
            }
          }}
        />
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <span className="bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
            {sizeText}
          </span>
        </div>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#c26a2e] transition-colors">{breed.name}</h3>
        
        <div className="mt-auto space-y-2">
          <div className="flex items-center text-sm text-gray-600">
            <span className="material-symbols-rounded text-[18px] mr-2 text-[#c26a2e]">public</span>
            <span className="truncate">{breed.origin || 'Origen Desconocido'}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="material-symbols-rounded text-[18px] mr-2 text-[#c26a2e]">bolt</span>
            <span>Energía: {energyText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
