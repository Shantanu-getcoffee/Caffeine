import axios from 'axios';

export async function fetchCafes(lat, lon, radiusMeters = 10000) {
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="cafe"](around:${radiusMeters},${lat},${lon});
      way["amenity"="cafe"](around:${radiusMeters},${lat},${lon});
      relation["amenity"="cafe"](around:${radiusMeters},${lat},${lon});
    );
    out center tags;
  `;

  const { data } = await axios.post(
    'https://overpass-api.de/api/interpreter',
    query,
    { headers: { 'Content-Type': 'text/plain' } }
  );

  return (data.elements || []).map(e => {
    const center = e.type === 'node'
      ? { lat: e.lat, lon: e.lon }
      : e.center || null;

    return {
      id: `${e.type}-${e.id}`,
      name: e.tags?.name || 'Unnamed Cafe',
      lat: center?.lat,
      lon: center?.lon,
      address: [
        e.tags?.['addr:housenumber'],
        e.tags?.['addr:street'],
        e.tags?.['addr:city']
      ].filter(Boolean).join(', ')
    };
  }).filter(c => c.lat && c.lon);
}