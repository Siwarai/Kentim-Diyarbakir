import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, CheckCircle, X, Search, Crosshair, Map } from 'lucide-react';

// Custom Pin Icon for Location Picker
const pickerIcon = L.divIcon({
  className: 'location-picker-icon',
  html: `
    <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
      <div style="background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); width: 38px; height: 38px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 0 20px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center;">
        <div style="width: 12px; height: 12px; background: white; border-radius: 50%; transform: rotate(45deg);"></div>
      </div>
      <div style="width: 16px; height: 6px; background: rgba(0,0,0,0.4); border-radius: 50%; margin-top: -4px; filter: blur(2px);"></div>
    </div>
  `,
  iconSize: [38, 46],
  iconAnchor: [19, 46]
});

// Component to handle map clicks & re-centering
function MapEventsHandler({ position, setPosition, onLocationChange }) {
  const map = useMap();

  useMapEvents({
    click(e) {
      const newPos = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      map.panTo(newPos);
      if (onLocationChange) onLocationChange(newPos[0], newPos[1]);
    }
  });

  return null;
}

export default function LocationPickerModal({ isOpen, onClose, initialLat = 37.9152, initialLng = 40.2014, initialAddress = '', onConfirmLocation }) {
  const [position, setPosition] = useState([initialLat, initialLng]);
  const [addressText, setAddressText] = useState(initialAddress || 'Bağlar / Diyarbakır');
  const [isLocating, setIsLocating] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const lat = initialLat || 37.9152;
      const lng = initialLng || 40.2014;
      setPosition([lat, lng]);
      if (initialAddress) {
        setAddressText(initialAddress);
      } else {
        reverseGeocode(lat, lng);
      }
    }
  }, [isOpen, initialLat, initialLng, initialAddress]);

  const reverseGeocode = async (lat, lng) => {
    setIsGeocoding(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
        headers: { 'Accept-Language': 'tr' }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.address) {
          const road = data.address.road || data.address.pedestrian || data.address.suburb || data.address.neighbourhood || '';
          const suburb = data.address.suburb || data.address.district || data.address.town || 'Diyarbakır';
          const formatted = `${suburb}${road ? ' / ' + road : ''} / Diyarbakır`;
          setAddressText(formatted);
          setIsGeocoding(false);
          return;
        }
      }
    } catch (e) {}

    // Smart Diyarbakır Fallback
    let district = 'Diyarbakır';
    if (lat > 37.925) district = 'Kayapınar';
    else if (lng > 40.220) district = 'Sur';
    else if (lat < 37.910) district = 'Bağlar';
    else district = 'Yenişehir';

    setAddressText(`${district} / Diyarbakır (Koordinat: ${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    setIsGeocoding(false);
  };

  const handleMarkerDragEnd = (e) => {
    const marker = e.target;
    if (marker != null) {
      const newLat = marker.getLatLng().lat;
      const newLng = marker.getLatLng().lng;
      setPosition([newLat, newLng]);
      reverseGeocode(newLat, newLng);
    }
  };

  const handleFindGPSLocation = () => {
    if (!navigator.geolocation) {
      alert('Cihazınızda GPS konumu desteklenmiyor.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition([lat, lng]);
        reverseGeocode(lat, lng);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        alert('GPS konumu alınamadı. Lütfen haritadan elle bir nokta seçiniz.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleConfirm = () => {
    if (onConfirmLocation) {
      onConfirmLocation({
        latitude: position[0],
        longitude: position[1],
        addressText: addressText
      });
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal-content" style={{ maxWidth: '680px', width: '92%', padding: 0, borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(59, 130, 246, 0.3)', background: '#0b1329', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)' }}>
        
        {/* MODAL HEADER */}
        <div style={{ padding: '18px 24px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '8px', borderRadius: '12px', color: '#60a5fa' }}>
              <MapPin size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                📍 Konumu Haritadan Seç
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0 }}>
                Sorun veya talebin bulunduğu noktaya tıklayın veya iğneyi sürükleyin
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#94a3b8', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* MAP CONTAINER */}
        <div style={{ position: 'relative', width: '100%', height: '380px' }}>
          <MapContainer
            center={position}
            zoom={14}
            style={{ width: '100%', height: '100%' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker
              position={position}
              icon={pickerIcon}
              draggable={true}
              eventHandlers={{ dragend: handleMarkerDragEnd }}
            />
            <MapEventsHandler
              position={position}
              setPosition={setPosition}
              onLocationChange={(lat, lng) => reverseGeocode(lat, lng)}
            />
          </MapContainer>

          {/* GPS OVERLAY BUTTON */}
          <button
            type="button"
            onClick={handleFindGPSLocation}
            disabled={isLocating}
            style={{
              position: 'absolute',
              bottom: '16px',
              right: '16px',
              zIndex: 1000,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '30px',
              padding: '10px 18px',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 8px 20px rgba(16,185,129,0.5)'
            }}
          >
            <Navigation size={16} />
            {isLocating ? 'GPS Konumu Alınıyor...' : '🎯 Konumumu Bul (GPS)'}
          </button>
        </div>

        {/* CONFIRMATION / ADDRESS SELECTION FOOTER */}
        <div style={{ padding: '20px 24px', background: '#070d1d', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '0.76rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Seçilen Adres & Konum Detayı
            </label>
            <input
              type="text"
              className="form-control"
              value={addressText}
              onChange={(e) => setAddressText(e.target.value)}
              placeholder="Adres girmek için haritada bir noktaya tıklayın..."
              style={{ marginTop: '6px', fontSize: '0.88rem', background: 'rgba(15,23,42,0.9)', color: '#ffffff', fontWeight: '600' }}
            />
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
              <span>{isGeocoding ? '⏳ Adres tespiti yapılıyor...' : '✅ Konum başarıyla sabitlendi'}</span>
              <span>Enlem: {position[0].toFixed(5)}, Boylam: {position[1].toFixed(5)}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              style={{ padding: '12px', justifyContent: 'center', fontSize: '0.88rem' }}
            >
              İptal
            </button>

            <button
              type="button"
              className="btn-primary"
              onClick={handleConfirm}
              style={{ padding: '12px', justifyContent: 'center', fontSize: '0.88rem', background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' }}
            >
              <CheckCircle size={18} />
              Konumu Onayla ve Seç
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
