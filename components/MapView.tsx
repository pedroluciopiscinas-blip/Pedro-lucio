
import React, { useState, useEffect, useMemo } from 'react';
import { Customer } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  MapPin, 
  Navigation, 
  Compass, 
  LocateFixed, 
  AlertCircle,
  ExternalLink,
  Map as MapIcon,
  Search,
  Maximize2,
  Layers as LayersIcon,
  Box
} from 'lucide-react';

// Fix for Leaflet default icon issue in React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom marker with label
const createCustomerIcon = (name: string) => {
  return L.divIcon({
    className: 'custom-customer-marker',
    html: `
      <div class="relative flex flex-col items-center group">
        <div class="bg-blue-600 text-white text-[11px] font-black px-3 py-1.5 rounded-xl shadow-2xl border-2 border-white whitespace-nowrap mb-1 uppercase tracking-tighter transform group-hover:scale-110 transition-transform">
          ${name}
        </div>
        <div class="w-4 h-4 bg-blue-600 border-2 border-white rounded-full shadow-xl"></div>
        <div class="w-1 h-3 bg-blue-600/50 blur-[1px] -mt-1"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });
};

// Component to center map when user location or selection changes
const ChangeView = ({ center, zoom }: { center: [number, number], zoom: number }) => {
  const map = useMap();
  map.setView(center, zoom);
  return null;
};

interface Props {
  customers: Customer[];
}

export const MapView: React.FC<Props> = ({ customers }) => {
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortByDistance, setSortByDistance] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([38.5833, -8.9000]); // Default Palmela
  const [mapZoom, setMapZoom] = useState(11);
  const [mapType, setMapType] = useState<'street' | 'satellite' | 'waze'>('street');
  const [is3D, setIs3D] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(loc);
          setMapCenter([loc.lat, loc.lng]);
          setMapZoom(13);
        },
        (err) => console.error("Erro GPS:", err)
      );
    }
  }, []);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const filteredCustomers = customers
    .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.address.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortByDistance && userLocation && a.coordinates && b.coordinates) {
        const distA = calculateDistance(userLocation.lat, userLocation.lng, a.coordinates.lat, a.coordinates.lng);
        const distB = calculateDistance(userLocation.lat, userLocation.lng, b.coordinates.lat, b.coordinates.lng);
        return distA - distB;
      }
      return 0;
    });

  const getMapLink = (c: Customer, type: 'google' | 'waze') => {
    if (c.coordinates) {
      if (type === 'google') return `https://www.google.com/maps/search/?api=1&query=${c.coordinates.lat},${c.coordinates.lng}`;
      return `https://waze.com/ul?ll=${c.coordinates.lat},${c.coordinates.lng}&navigate=yes`;
    }
    if (type === 'google') return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`;
    return `https://waze.com/ul?q=${encodeURIComponent(c.address)}&navigate=yes`;
  };

  const focusOnCustomer = (lat: number, lng: number) => {
    setMapCenter([lat, lng]);
    setMapZoom(16);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 mb-12">
        <div className="max-w-xs">
          <h2 className="text-5xl font-black text-gray-900 tracking-tighter leading-[0.9] mb-4">
            Mapa<br />de<br />Rotas
          </h2>
          <p className="text-gray-400 font-bold text-lg leading-tight">
            Otimize suas visitas por proximidade geográfica.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <button 
            onClick={() => setIs3D(!is3D)}
            className={`h-16 px-8 rounded-2xl border border-gray-100 transition-all flex items-center gap-3 font-black text-[11px] uppercase tracking-widest shadow-sm ${is3D ? 'bg-blue-600 text-white border-blue-600 shadow-blue-100' : 'bg-white text-gray-400 hover:bg-gray-50'}`}
          >
            <Box size={22} /> 3D
          </button>
          
          <button 
            onClick={() => setMapType(mapType === 'satellite' ? 'street' : 'satellite')}
            className={`h-16 px-8 rounded-2xl border border-gray-100 transition-all flex items-center gap-3 font-black text-[11px] uppercase tracking-widest shadow-sm ${mapType === 'satellite' ? 'bg-blue-600 text-white border-blue-600 shadow-blue-100' : 'bg-white text-gray-400 hover:bg-gray-50'}`}
          >
            <LayersIcon size={22} /> Satélite
          </button>

          <button 
            onClick={() => setMapType(mapType === 'waze' ? 'street' : 'waze')}
            className={`h-16 px-8 rounded-2xl border border-gray-100 transition-all flex items-center gap-3 font-black text-[11px] uppercase tracking-widest shadow-sm ${mapType === 'waze' ? 'bg-cyan-500 text-white border-cyan-500 shadow-cyan-100' : 'bg-white text-gray-400 hover:bg-gray-50'}`}
          >
            <Navigation size={22} /> Waze
          </button>
          
          <div className="relative min-w-[300px]">
            <input 
              type="text" 
              placeholder="Buscar cliente ou morada..."
              className="w-full h-16 pl-8 pr-14 rounded-2xl border border-gray-100 bg-white focus:ring-2 focus:ring-blue-500 outline-none font-bold text-sm shadow-sm placeholder:text-gray-300"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <Search className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300" size={22} />
          </div>
        </div>
      </header>

      {/* Interactive Map Section */}
      <div 
        className={`bg-white p-4 rounded-[40px] shadow-xl border border-gray-100 overflow-hidden h-[650px] relative z-0 transition-all duration-700 ${is3D ? 'perspective-map' : ''}`}
        style={is3D ? { 
          perspective: '1000px',
          transformStyle: 'preserve-3d'
        } : {}}
      >
        <div 
          className="w-full h-full transition-transform duration-700"
          style={is3D ? { 
            transform: 'rotateX(35deg) translateY(-20px)',
            transformOrigin: 'bottom center'
          } : {}}
        >
          <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%', borderRadius: '32px' }}>
            <ChangeView center={mapCenter} zoom={mapZoom} />
            {mapType === 'street' ? (
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            ) : mapType === 'satellite' ? (
              <TileLayer
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EBP, and the GIS User Community'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
            ) : (
              <TileLayer
                attribution='Map data &copy; <a href="https://www.waze.com">Waze</a>'
                url="https://worldtiles{s}.waze.com/tiles/{z}/{x}/{y}.png"
                subdomains="1234"
              />
            )}
            
            {userLocation && (
              <Marker position={[userLocation.lat, userLocation.lng]}>
                <Popup>
                  <div className="text-center">
                    <p className="font-black text-blue-600 uppercase text-[10px]">Você está aqui</p>
                  </div>
                </Popup>
              </Marker>
            )}

            {customers.filter(c => c.coordinates).map(c => (
              <Marker 
                key={c.id} 
                position={[c.coordinates!.lat, c.coordinates!.lng]}
                icon={createCustomerIcon(c.name.split(' ')[0])}
              >
                <Popup>
                  <div className="p-2 min-w-[150px]">
                    <h4 className="font-black text-blue-900 uppercase text-sm mb-1">{c.name}</h4>
                    <p className="text-[10px] text-gray-400 font-bold mb-3">{c.address}</p>
                    <div className="flex flex-col gap-2">
                      <a 
                        href={getMapLink(c, 'google')} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-blue-600 text-white text-[10px] font-black uppercase py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-2 shadow-lg hover:bg-blue-700 transition-all"
                      >
                        <ExternalLink size={14} /> Google Maps
                      </a>
                      <a 
                        href={getMapLink(c, 'waze')} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-cyan-500 text-white text-[10px] font-black uppercase py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-2 shadow-lg hover:bg-cyan-600 transition-all"
                      >
                        <Navigation size={14} /> Waze
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      {userLocation && (
        <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex items-center gap-3">
          <div className="bg-green-500 w-2 h-2 rounded-full animate-pulse" />
          <p className="text-xs font-black text-green-700 uppercase tracking-widest">Sua localização está ativa</p>
        </div>
      )}

      {filteredCustomers.length === 0 ? (
        <div className="py-40 text-center bg-white rounded-[48px] border-4 border-dashed border-gray-50">
          <MapIcon size={80} className="mx-auto text-gray-100 mb-8" />
          <h3 className="text-2xl font-black text-gray-300">Nenhum cliente mapeado</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCustomers.map(c => {
            const distance = userLocation && c.coordinates 
              ? calculateDistance(userLocation.lat, userLocation.lng, c.coordinates.lat, c.coordinates.lng) 
              : null;

            return (
              <div key={c.id} className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-200 transition-all group">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex gap-4">
                    <div className="bg-blue-50 p-4 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="font-black text-xl text-gray-900 uppercase tracking-tight">{c.name}</h4>
                      <p className="text-xs text-gray-400 font-bold mt-1 max-w-[200px] truncate">{c.address}</p>
                    </div>
                  </div>
                  
                  {distance !== null && (
                    <div className="text-right">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Distância</p>
                      <p className="text-xl font-black text-gray-900">{distance.toFixed(1)} km</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button 
                    onClick={() => c.coordinates && focusOnCustomer(c.coordinates.lat, c.coordinates.lng)}
                    disabled={!c.coordinates}
                    className="flex items-center justify-center gap-3 bg-blue-50 border border-blue-100 py-4 rounded-2xl text-xs font-black text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Maximize2 size={16} /> FOCAR MAPA
                  </button>
                  <a 
                    href={getMapLink(c, 'google')}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 bg-gray-50 border border-gray-100 py-4 rounded-2xl text-xs font-black text-gray-700 hover:bg-white hover:border-blue-400 transition-all shadow-sm"
                  >
                    <ExternalLink size={16} className="text-blue-500" /> GOOGLE MAPS
                  </a>
                  <a 
                    href={getMapLink(c, 'waze')}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 bg-gray-50 border border-gray-100 py-4 rounded-2xl text-xs font-black text-gray-700 hover:bg-white hover:border-cyan-400 transition-all shadow-sm"
                  >
                    <Navigation size={16} className="text-cyan-500" /> WAZE
                  </a>
                </div>

                {!c.coordinates && (
                  <div className="mt-4 flex items-center gap-2 text-orange-600 bg-orange-50 p-3 rounded-xl border border-orange-100">
                    <AlertCircle size={14} />
                    <p className="text-[10px] font-black uppercase tracking-wider">Localização aproximada (Sem GPS salvo)</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
