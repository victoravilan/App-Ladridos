// src/pages/BreedComparator.jsx
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import breedsData from '../assets/breeds.json';

function SearchSelector({ value, onChange, placeholder }) {
  return (
    <div className="search-selector">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="search-select"
      >
        <option value="">{placeholder}</option>
        {breedsData.map(breed => (
          <option key={breed.id} value={breed.id}>
            {breed.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function ComparisonTable({ breeds }) {
  const rows = [
    { label: 'Origen', key: 'origin' },
    { label: 'Tamaño', render: (b) => b.size.category },
    { label: 'Energía', key: 'exercise_needs' },
    { label: 'Cuidado del pelaje', key: 'grooming' },
    { label: 'Bueno con niños', render: (b) => b.good_with_children ? '✅ Sí' : '❌ No' },
    { label: 'Temperamento', render: (b) => b.temperament.join(', ') },
    { label: 'Aptitudes', render: (b) => b.aptitudes.join(', ') },
    { label: 'Problemas de salud', render: (b) => b.health_issues.join(', ') },
    { label: 'Esperanza de vida', render: (b) => `${b.life_expectancy_years[0]}–${b.life_expectancy_years[1]} años` }
  ];

  return (
    <div className="comparison-table-container">
      <table className="comparison-table">
        <thead>
          <tr>
            <th>Característica</th>
            {breeds.map(breed => (
              <th key={breed.id}>{breed.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.label}>
              <td><strong>{row.label}</strong></td>
              {breeds.map(breed => (
                <td key={breed.id}>
                  {row.render ? row.render(breed) : breed[row.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BreedComparator() {
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState(['', '', '']);

  const selectedBreeds = useMemo(() => {
    return selectedIds
      .map(id => breedsData.find(b => b.id === id))
      .filter(Boolean);
  }, [selectedIds]);

  const handleSelect = (index, id) => {
    const newIds = [...selectedIds];
    newIds[index] = id;
    setSelectedIds(newIds);
  };

  return (
    <div className="breed-comparator">
      <button onClick={() => navigate(-1)} className="back-button">← Volver</button>
      <h2>Comparar hasta 3 razas</h2>

      <div className="selectors">
        {[0, 1, 2].map(i => (
          <SearchSelector
            key={i}
            value={selectedIds[i]}
            onChange={(id) => handleSelect(i, id)}
            placeholder={`Raza ${i + 1}`}
          />
        ))}
      </div>

      {selectedBreeds.length >= 2 && (
        <ComparisonTable breeds={selectedBreeds} />
      )}

      {selectedBreeds.length > 0 && selectedBreeds.length < 2 && (
        <p className="hint">Selecciona al menos 2 razas para comparar.</p>
      )}
    </div>
  );
}