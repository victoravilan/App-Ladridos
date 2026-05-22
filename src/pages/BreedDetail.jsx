import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import breedsData from '../assets/breeds.json';

export default function BreedDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [breed, setBreed] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const found = breedsData.find(b => b.id === id);
    if (!found) {
      navigate('/');
      return;
    }
    setBreed(found);
  }, [id, navigate]);

  if (!breed) return (
    <div className="min-h-screen bg-[#fdfaf6] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c26a2e]"></div>
    </div>
  );

  const imageSrc = breed.image_url || '/images/logo%20ladridos.png';

  const formatRange = (range, unit = '') => {
    if (!range) return 'N/A';
    if (Array.isArray(range)) return `${range[0]} - ${range[1]}${unit}`;
    return `${range}${unit}`;
  };

  return (
    <div className="min-h-screen bg-[#fdfaf6] pb-20 animate-fade-in">
      
      {/* Hero Section */}
      <div className="relative h-80 md:h-96 bg-gray-900 overflow-hidden">
        <img 
          src={imageSrc} 
          alt={breed.name} 
          className="w-full h-full object-cover opacity-60"
          onError={(e) => {
            const currentSrc = e.target.src;
            if (currentSrc.endsWith('.png')) {
              e.target.src = currentSrc.replace('.png', '.jpg');
            } else if (currentSrc.includes('/Perros/')) {
              e.target.onerror = null;
              e.target.src = `https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=800&auto=format&fit=crop`;
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 bg-white/20 backdrop-blur-md text-white p-3 rounded-full hover:bg-white/30 transition-all z-10"
        >
          <span className="material-symbols-rounded">arrow_back</span>
        </button>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 z-10">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-[#c26a2e] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
                {breed.size?.category || 'Estándar'}
              </span>
              {breed.fci_group && (
                <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full">
                  FCI Grupo {breed.fci_group}
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2">{breed.name}</h1>
            <p className="text-white/90 text-lg flex items-center gap-2 font-medium">
              <span className="material-symbols-rounded text-sm">public</span>
              {breed.origin}
            </p>
          </div>
        </div>
      </div>

      {/* Navegación por pestañas */}
      <div className="bg-white sticky top-0 z-40 border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Resumen', icon: 'summarize' },
              { id: 'characteristics', label: 'Características', icon: 'pets' },
              { id: 'health', label: 'Salud', icon: 'medical_services' },
              { id: 'history', label: 'Historia', icon: 'auto_stories' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 font-bold whitespace-nowrap transition-all border-b-[3px] ${
                  activeTab === tab.id
                    ? 'border-[#c26a2e] text-[#c26a2e]'
                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <span className="material-symbols-rounded">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Pestaña: Resumen */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-rounded text-[#c26a2e] mb-2 text-3xl">height</span>
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Altura</span>
                <p className="text-xl font-extrabold text-gray-900">{formatRange(breed.size?.height_cm?.male, ' cm')}</p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-rounded text-[#c26a2e] mb-2 text-3xl">monitor_weight</span>
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Peso</span>
                <p className="text-xl font-extrabold text-gray-900">{formatRange(breed.size?.weight_kg?.male, ' kg')}</p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-rounded text-[#c26a2e] mb-2 text-3xl">favorite</span>
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Vida</span>
                <p className="text-xl font-extrabold text-gray-900">{breed.life_expectancy_years?.[0]}-{breed.life_expectancy_years?.[1]} años</p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-rounded text-[#c26a2e] mb-2 text-3xl">bolt</span>
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Energía</span>
                <p className="text-xl font-extrabold text-gray-900 capitalize">{breed.exercise_needs || 'Media'}</p>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                <span className="material-symbols-rounded text-[#c26a2e]">psychology</span>
                Temperamento
              </h2>
              <div className="flex flex-wrap gap-2">
                {breed.temperament?.map((trait, idx) => (
                  <span key={idx} className="bg-[#fcf3ed] text-[#a05220] px-4 py-2 rounded-full font-bold text-sm">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
            
            {breed.aptitudes && breed.aptitudes.length > 0 && (
              <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                  <span className="material-symbols-rounded text-[#c26a2e]">stars</span>
                  Aptitudes
                </h2>
                <div className="flex flex-wrap gap-2">
                  {breed.aptitudes.map((trait, idx) => (
                    <span key={idx} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-bold text-sm">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pestaña: Características */}
        {activeTab === 'characteristics' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold mb-6 text-gray-900">Cuidados Generales</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-rounded text-[#c26a2e]">child_friendly</span>
                    <span className="font-bold text-gray-700">Bueno con niños</span>
                  </div>
                  <span className={`font-extrabold ${breed.good_with_children ? 'text-green-600' : 'text-red-500'}`}>
                    {breed.good_with_children ? 'Sí' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-rounded text-[#c26a2e]">pets</span>
                    <span className="font-bold text-gray-700">Bueno con otros perros</span>
                  </div>
                  <span className={`font-extrabold ${breed.good_with_other_dogs ? 'text-green-600' : 'text-red-500'}`}>
                    {breed.good_with_other_dogs ? 'Sí' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-rounded text-[#c26a2e]">school</span>
                    <span className="font-bold text-gray-700">Entrenamiento</span>
                  </div>
                  <span className="font-extrabold text-[#c26a2e] capitalize">{breed.trainability || 'Medio'}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-rounded text-[#c26a2e]">content_cut</span>
                    <span className="font-bold text-gray-700">Cuidado del pelaje</span>
                  </div>
                  <span className="font-extrabold text-[#c26a2e] capitalize">{breed.grooming || 'Medio'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pestaña: Salud */}
        {activeTab === 'health' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                <span className="material-symbols-rounded text-[#c26a2e]">medical_services</span>
                Problemas Comunes
              </h2>
              {breed.health_issues && breed.health_issues.length > 0 ? (
                <div className="space-y-3">
                  {breed.health_issues.map((issue, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-4 bg-red-50 text-red-800 rounded-2xl">
                      <span className="material-symbols-rounded text-red-500">warning</span>
                      <span className="font-bold">{issue}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No hay problemas de salud específicos registrados.</p>
              )}
            </div>

            {breed.ethical_alerts && breed.ethical_alerts.length > 0 && (
              <div className="bg-amber-50 rounded-[2rem] p-6 md:p-8 border border-amber-200">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-amber-800">
                  <span className="material-symbols-rounded">info</span>
                  Advertencia Ética
                </h2>
                <div className="space-y-2">
                  {breed.ethical_alerts.map((alert, i) => (
                    <p key={i} className="text-amber-900 font-medium">{alert}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pestaña: Historia */}
        {activeTab === 'history' && (
          <div className="animate-fade-in">
            <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-900">
                <span className="material-symbols-rounded text-[#c26a2e]">auto_stories</span>
                Historia y Origen
              </h2>
              <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
                {breed.history || 'No hay información histórica disponible para esta raza.'}
              </p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
