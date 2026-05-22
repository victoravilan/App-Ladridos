import { useState, useEffect, useMemo } from 'react';
import pipicanesData from '../data/pipicanes';

// Función para normalizar texto (quitar acentos)
function normalize(text) {
  if (!text) return '';
  return text.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Calcular distancia entre dos puntos (fórmula de Haversine)
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Radio de la Tierra en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function Pipicanes() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [sortBy, setSortBy] = useState('barri'); // 'distance', 'barri', 'superficie'

  const baseLocation = userLocation;

  // Filtrar
  const filtered = useMemo(() => {
    return pipicanesData.filter(p => {
      const normalizedFilter = normalize(filter);
      return normalize(p.tipus).includes(normalizedFilter) ||
             normalize(p.adreca).includes(normalizedFilter) ||
             normalize(p.barri).includes(normalizedFilter) ||
             normalize(p.districte).includes(normalizedFilter);
    });
  }, [filter]);

  // Ordenar
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === 'barri') {
        return normalize(a.barri).localeCompare(normalize(b.barri));
      } else if (sortBy === 'superficie') {
        return (b.superficie || 0) - (a.superficie || 0); // Mayor a menor
      } else if (sortBy === 'distance' && baseLocation) {
        const distA = calculateDistance(a.lat, a.lng, baseLocation.lat, baseLocation.lng);
        const distB = calculateDistance(b.lat, b.lng, baseLocation.lat, baseLocation.lng);
        return distA - distB;
      }
      return 0;
    });
  }, [filtered, sortBy, baseLocation]);

  const openMap = (p) => {
    const query = encodeURIComponent(`${p.tipus} ${p.adreca} Barcelona`);
    window.open('https://www.google.com/maps/search/?api=1&query=' + query, '_blank');
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocalización no soportada');
      return;
    }
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setSortBy('distance');
      },
      (error) => {
        setLocationError('No se pudo obtener la ubicación');
        console.error(error);
      }
    );
  };

  const clearLocation = () => {
    setUserLocation(null);
    setSortBy('barri');
  };

  const getMapUrl = (p) => {
    return `https://www.google.com/maps/embed/v1/place?key=AIzaSyCB8lcrDm3BNUvOkMKfIxt2fTgNwoCVOAA&q=${encodeURIComponent(`${p.tipus} ${p.adreca}, Barcelona`)}`;
  };

  return (
    <div className="min-h-screen bg-[#fdfaf6] pb-24 animate-fade-in flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-center">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            Parques y <span className="text-[#2b5a41]">Pipicanes</span>
          </h1>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#2b5a41] to-[#1e402e] p-8 md:p-16 text-white rounded-b-[3rem] shadow-lg mb-8 relative overflow-hidden max-w-7xl mx-auto w-full">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white opacity-5 mix-blend-overlay blur-xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white opacity-5 mix-blend-overlay blur-lg"></div>
        
        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <span className="inline-block bg-[#d4f2e3] text-[#2b5a41] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
            Directorio Oficial
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight leading-tight">Zonas de recreo en Barcelona</h2>
          <p className="text-[#d4f2e3] text-lg font-medium mb-8">
            Encuentra áreas diseñadas para que tu compañero canino juegue libremente.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 max-w-2xl mx-auto">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-rounded text-gray-400 group-focus-within:text-[#2b5a41] transition-colors">search</span>
              </div>
              <input
                type="text"
                className="block w-full pl-11 pr-4 py-3 border-0 rounded-2xl leading-5 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-[#2b5a41]/50 transition-all duration-300 shadow-sm"
                placeholder="Buscar por dirección o barrio..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-white text-[#2b5a41] px-6 py-3 rounded-2xl font-bold hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
              onClick={getCurrentLocation}
              title="Usar mi ubicación"
            >
              <span className="material-symbols-rounded mr-2">my_location</span>
              Cerca de mí
            </button>
          </div>

          {(userLocation || locationError) && (
            <div className="mt-4 text-sm font-medium">
              {userLocation && (
                <button
                  type="button"
                  className="inline-flex items-center bg-[#1e402e] text-white px-4 py-2 rounded-full hover:bg-black/20 transition-colors"
                  onClick={clearLocation}
                >
                  <span className="material-symbols-rounded text-sm mr-1">close</span>
                  Mostrando lugares cercanos (Limpiar)
                </button>
              )}
              {locationError && <p className="text-red-300 bg-red-900/50 inline-block px-4 py-2 rounded-full mt-2">{locationError}</p>}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col lg:flex-row gap-8">
        
        {/* Controles y Lista */}
        <div className="w-full lg:w-1/3 flex flex-col h-[calc(100vh-250px)]">
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 mb-4 flex gap-2 overflow-x-auto">
            <button
              className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${sortBy === 'barri' ? 'bg-[#2b5a41] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
              onClick={() => setSortBy('barri')}
            >
              Barrio
            </button>
            <button
              className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${sortBy === 'superficie' ? 'bg-[#2b5a41] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
              onClick={() => setSortBy('superficie')}
            >
              Tamaño
            </button>
            <button
              className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${sortBy === 'distance' ? 'bg-[#2b5a41] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 opacity-50 cursor-not-allowed'}`}
              onClick={() => baseLocation && setSortBy('distance')}
              disabled={!baseLocation}
              title={!baseLocation ? "Requiere ubicación" : ""}
            >
              Cercanía
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 flex-1 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <span className="font-bold text-gray-900">{sorted.length} resultados</span>
            </div>
            <div className="overflow-y-auto flex-1 p-2 space-y-2">
              {sorted.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <span className="material-symbols-rounded text-4xl mb-2 opacity-50">pets</span>
                  <p>No se encontraron áreas caninas.</p>
                </div>
              ) : (
                sorted.map(p => {
                  const distance = baseLocation 
                    ? calculateDistance(p.lat, p.lng, baseLocation.lat, baseLocation.lng).toFixed(1)
                    : null;
                  const isSelected = selected?.id === p.id;
                  
                  return (
                    <article
                      key={p.id}
                      className={`cursor-pointer p-4 rounded-2xl border-2 transition-all duration-200 ${isSelected ? 'border-[#2b5a41] bg-[#2b5a41]/5 shadow-md' : 'border-transparent hover:bg-gray-50 hover:border-gray-100'}`}
                      onClick={() => setSelected(p)}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-gray-900 text-lg leading-tight pr-4">{p.tipus}</h3>
                        {distance && (
                          <span className="bg-white text-[#2b5a41] border border-[#2b5a41]/20 text-xs font-bold px-2 py-1 rounded-lg whitespace-nowrap shadow-sm">
                            {distance} km
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-3 flex items-start gap-1">
                        <span className="material-symbols-rounded text-[16px] mt-0.5 text-gray-400">location_on</span>
                        <span>{p.adreca}<br/>{p.barri} ({p.districte})</span>
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="inline-flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                          <span className="material-symbols-rounded text-[14px] mr-1">straighten</span>
                          {p.superficie ? `${Math.round(p.superficie)} m²` : 'N/D'}
                        </span>
                        <span className="inline-flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                          <span className="material-symbols-rounded text-[14px] mr-1">corporate_fare</span>
                          {p.gestio === 'PARCS I JARDINS' ? 'Público' : p.gestio}
                        </span>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Mapa */}
        <div className="w-full lg:w-2/3 h-[400px] lg:h-[calc(100vh-250px)]">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 h-full overflow-hidden flex flex-col relative group">
            {selected ? (
              <>
                <div className="p-4 sm:p-6 bg-white border-b border-gray-100 absolute top-0 left-0 right-0 z-10 shadow-sm transition-transform transform translate-y-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-1">{selected.tipus}</h2>
                      <p className="text-gray-600 text-sm">{selected.adreca}, {selected.barri}</p>
                    </div>
                    <button
                      type="button"
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-full transition-colors flex-shrink-0"
                      onClick={() => openMap(selected)}
                      title="Abrir en Google Maps"
                    >
                      <span className="material-symbols-rounded">open_in_new</span>
                    </button>
                  </div>
                </div>
                <div className="flex-1 bg-gray-100 relative mt-[88px]">
                  <iframe
                    title={"Mapa de " + selected.adreca}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    src={getMapUrl(selected)}
                    allowFullScreen
                    className="absolute inset-0"
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 bg-gray-50">
                <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                  <span className="material-symbols-rounded text-5xl text-gray-300">map</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Explora el Mapa</h3>
                <p className="max-w-md">Selecciona un área de esparcimiento en la lista para ver su ubicación exacta e información detallada.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
