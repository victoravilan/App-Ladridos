import { useState, useEffect, useMemo } from 'react';
import tiendasData from '../data/tiendas';

function normalize(text) {
  if (!text) return '';
  return text.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Calcular distancia entre dos puntos
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function Tiendas() {
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name', 'address', 'distance'

  const baseLocation = userLocation;

  const filtered = useMemo(() => {
    return tiendasData.filter(t =>
      normalize(t.name).includes(normalize(filter)) ||
      normalize(t.address).includes(normalize(filter)) ||
      t.services.some(s => normalize(s).includes(normalize(filter)))
    );
  }, [filter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') {
        return normalize(a.name).localeCompare(normalize(b.name));
      } else if (sortBy === 'address') {
        return normalize(a.address).localeCompare(normalize(b.address));
      } else if (sortBy === 'distance' && baseLocation) {
        const distA = calculateDistance(a.lat, a.lng, baseLocation.lat, baseLocation.lng);
        const distB = calculateDistance(b.lat, b.lng, baseLocation.lat, baseLocation.lng);
        return distA - distB;
      }
      return 0;
    });
  }, [filtered, sortBy, baseLocation]);

  const callPhone = (phone) => {
    window.location.href = 'tel:' + phone;
  };

  const openMap = (t) => {
    const query = encodeURIComponent(`${t.name} ${t.address} Barcelona`);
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
    setSortBy('name');
  };

  return (
    <div className="min-h-screen bg-[#fdfaf6] pb-24 animate-fade-in flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-center">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            Buscador de <span className="text-[#1c4587]">Tiendas</span>
          </h1>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#1c4587] to-[#112a52] p-8 md:p-16 text-white rounded-b-[3rem] shadow-lg mb-8 relative overflow-hidden max-w-7xl mx-auto w-full">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white opacity-5 mix-blend-overlay blur-xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white opacity-5 mix-blend-overlay blur-lg"></div>
        
        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <span className="inline-block bg-[#d2e3fc] text-[#1c4587] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
            Directorio Comercial
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight leading-tight">Tiendas de Mascotas</h2>
          <p className="text-[#d2e3fc] text-lg font-medium mb-8">
            Encuentra alimentos, accesorios y servicios para tu mascota cerca de ti.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 max-w-2xl mx-auto">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-rounded text-gray-400 group-focus-within:text-[#1c4587] transition-colors">search</span>
              </div>
              <input
                type="text"
                className="block w-full pl-11 pr-4 py-3 border-0 rounded-2xl leading-5 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-[#1c4587]/50 transition-all duration-300 shadow-sm"
                placeholder="Buscar por nombre, zona o servicio..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-white text-[#1c4587] px-6 py-3 rounded-2xl font-bold hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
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
                  className="inline-flex items-center bg-[#112a52] text-white px-4 py-2 rounded-full hover:bg-black/20 transition-colors"
                  onClick={clearLocation}
                >
                  <span className="material-symbols-rounded text-sm mr-1">close</span>
                  Mostrando tiendas cercanas (Limpiar)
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
              className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${sortBy === 'name' ? 'bg-[#1c4587] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
              onClick={() => setSortBy('name')}
            >
              Nombre
            </button>
            <button
              className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${sortBy === 'address' ? 'bg-[#1c4587] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
              onClick={() => setSortBy('address')}
            >
              Dirección
            </button>
            <button
              className={`flex-1 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${sortBy === 'distance' ? 'bg-[#1c4587] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 opacity-50 cursor-not-allowed'}`}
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
                  <span className="material-symbols-rounded text-4xl mb-2 opacity-50">storefront</span>
                  <p>No se encontraron tiendas.</p>
                </div>
              ) : (
                sorted.map(t => {
                  const distance = baseLocation 
                    ? calculateDistance(t.lat, t.lng, baseLocation.lat, baseLocation.lng).toFixed(1)
                    : null;
                  const isSelected = selected?.id === t.id;
                  
                  return (
                    <article
                      key={t.id}
                      className={`cursor-pointer p-4 rounded-2xl border-2 transition-all duration-200 ${isSelected ? 'border-[#1c4587] bg-[#1c4587]/5 shadow-md' : 'border-transparent hover:bg-gray-50 hover:border-gray-100'}`}
                      onClick={() => setSelected(t)}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-gray-900 text-lg leading-tight pr-4">{t.name}</h3>
                        {distance && (
                          <span className="bg-white text-[#1c4587] border border-[#1c4587]/20 text-xs font-bold px-2 py-1 rounded-lg whitespace-nowrap shadow-sm">
                            {distance} km
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2 flex items-start gap-1">
                        <span className="material-symbols-rounded text-[16px] mt-0.5 text-gray-400">location_on</span>
                        <span>{t.address}</span>
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mt-3">
                        {t.services.slice(0, 2).map(s => (
                          <span key={s} className="inline-flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                            {s}
                          </span>
                        ))}
                        {t.services.length > 2 && (
                          <span className="inline-flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                            +{t.services.length - 2}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Mapa y Detalles */}
        <div className="w-full lg:w-2/3 h-[400px] lg:h-[calc(100vh-250px)]">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 h-full overflow-hidden flex flex-col relative group">
            {selected ? (
              <>
                <div className="p-4 sm:p-6 bg-white border-b border-gray-100 absolute top-0 left-0 right-0 z-10 shadow-sm">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-2">{selected.name}</h2>
                      <p className="text-gray-600 text-sm mb-1"><strong>📍 Dirección:</strong> {selected.address}</p>
                      <p className="text-gray-600 text-sm mb-1"><strong>🕐 Horario:</strong> {selected.hours}</p>
                      <p className="text-gray-600 text-sm"><strong>🛍️ Servicios:</strong> {selected.services.join(', ')}</p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        className="flex-1 sm:flex-none inline-flex items-center justify-center bg-[#1c4587] text-white px-4 py-2 rounded-xl font-bold hover:bg-[#112a52] transition-colors shadow-sm"
                        onClick={() => callPhone(selected.phone)}
                      >
                        <span className="material-symbols-rounded mr-2 text-sm">call</span>
                        Llamar
                      </button>
                      <button
                        type="button"
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-xl transition-colors flex-shrink-0"
                        onClick={() => openMap(selected)}
                        title="Abrir en Google Maps"
                      >
                        <span className="material-symbols-rounded">open_in_new</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex-1 bg-gray-100 relative mt-[140px] sm:mt-[120px]">
                  <iframe
                    title={"Mapa de " + selected.name}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyCB8lcrDm3BNUvOkMKfIxt2fTgNwoCVOAA&q=${encodeURIComponent(selected.name + ' ' + selected.address + ' Barcelona')}`}
                    allowFullScreen
                    className="absolute inset-0"
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 bg-gray-50">
                <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                  <span className="material-symbols-rounded text-5xl text-gray-300">storefront</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Explora Tiendas</h3>
                <p className="max-w-md">Selecciona una tienda en la lista para ver su ubicación exacta, horarios y cómo contactar.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
