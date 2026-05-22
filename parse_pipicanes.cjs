const fs = require('fs');
const path = require('path');

const inputPath = path.join(__dirname, 'arees_gossos_i_esbarjo_gossos.json');
const outputPath = path.join(__dirname, 'src', 'data', 'pipicanes.js');

try {
  const rawData = fs.readFileSync(inputPath, 'utf8');
  const pipicanesData = JSON.parse(rawData);

  // Extract only needed fields to keep it light
  const processedData = pipicanesData.map((item, index) => ({
    id: item.id || `pipican-${index}`,
    tipus: item.tipus,
    adreca: item.adreca,
    barri: item.nom_barri,
    districte: item.nom_districte,
    lat: parseFloat(item.latitud),
    lng: parseFloat(item.longitud),
    gestio: item.gestio,
    superficie: parseFloat(item.superficie_m2)
  }));

  const fileContent = `// Archivo generado automáticamente a partir de arees_gossos_i_esbarjo_gossos.json
const pipicanesData = ${JSON.stringify(processedData, null, 2)};

export default pipicanesData;
`;

  fs.writeFileSync(outputPath, fileContent, 'utf8');
  console.log(`✅ Successfully processed ${processedData.length} locations to ${outputPath}`);
} catch (error) {
  console.error('Error processing JSON:', error);
}
