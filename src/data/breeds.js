import rawBreeds from '../assets/breeds.json';

function decodeMojibake(value) {
  if (typeof value !== 'string' || !/[ÃÂ]/.test(value)) {
    return value;
  }

  let decodedValue = value;

  for (let i = 0; i < 3; i += 1) {
    try {
      const nextValue = new TextDecoder('utf-8', { fatal: true }).decode(
        Uint8Array.from([...decodedValue].map((char) => char.charCodeAt(0)))
      );

      if (nextValue === decodedValue) {
        break;
      }

      decodedValue = nextValue;
    } catch {
      break;
    }
  }

  return decodedValue.replace(/\u00a0/g, ' ').trim();
}

function normalizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entryValue]) => [key, normalizeValue(entryValue)])
    );
  }

  return decodeMojibake(value);
}

const breedsData = rawBreeds.map(normalizeValue);

export default breedsData;
