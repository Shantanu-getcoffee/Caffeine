import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState,useEffect } from 'react';
import { fetchCafes } from './api/overpass';
import { useMap } from 'react-leaflet';

function RecenterMap({ lat, lon }) {
  const map = useMap(); // get the Leaflet map instance

  useEffect(() => {
    if (lat && lon) {
      map.setView([lat, lon], 14); // move the map to new coords
    }
  }, [lat, lon, map]); // run this whenever lat or lon changes

  return null; // this component doesn’t render anything visible
}

export default function App() {
  const [center, setCenter] = useState([22.7196, 75.8577]); // Indore
  const [cafes, setCafes] = useState([]);

  const handleUseMyLocation = async () => {
    
    if (!navigator.geolocation) {
      alert('Geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      console.log("My location:", pos.coords.latitude, pos.coords.longitude);

      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setCenter([lat, lon]);
      const data = await fetchCafes(lat, lon);
      console.log("Fetched cafes:", data);
      setCafes(data);
    }, () => {
      alert('Unable to get location');
    });

    
  };

  return (
    <>
      <button
        onClick={handleUseMyLocation}
        style={{ position: 'absolute', zIndex: 1000, margin: '10px', padding: '8px' }}
      >
        Use My Location
      </button>

      <MapContainer center={center} zoom={14} style={{ height: '100vh', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap lat={center[0]} lon={center[1]} />
        {cafes.map(cafe => (
          <Marker key={cafe.id} position={[cafe.lat, cafe.lon]}>
            <Popup>
              <strong>{cafe.name}</strong><br />
              {cafe.address}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </>
  );
}