import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Color-coded markers for flood risk
const floodIcons = {
    high: new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    }),
    medium: new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-yellow.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    }),
    low: new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    }),
    default: new L.Icon({
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    })
};

// Component to auto-fit map bounds to markers
function MapBounds({ cities }) {
    const map = useMap();

    React.useEffect(() => {
        if (cities && cities.length > 0) {
            // Limit to top 100 cities for bounds calculation to prevent lag
            const topCities = cities.slice(0, 100);
            const bounds = L.latLngBounds(topCities.map(city => [city.lat, city.lng]));
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 });
        }
    }, [cities, map]);

    return null;
}

export default function MapView({ cities, selectedCity, onCityClick }) {
    const defaultCenter = [20, 0]; // Center of world
    const defaultZoom = 2;

    // Limit markers to prevent browser freeze
    const MAX_MARKERS = 1000;
    const displayCities = cities?.slice(0, MAX_MARKERS) || [];
    const hasMoreCities = cities?.length > MAX_MARKERS;

    return (
        <div className="h-full w-full rounded-lg overflow-hidden border border-border shadow-lg">
            <MapContainer
                center={defaultCenter}
                zoom={defaultZoom}
                className="h-full w-full"
                zoomControl={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {displayCities.length > 0 && <MapBounds cities={displayCities} />}

                {/* Cluster markers for better performance */}
                <MarkerClusterGroup
                    chunkedLoading
                    maxClusterRadius={50}
                    spiderfyOnMaxZoom={true}
                    showCoverageOnHover={false}
                >
                    {displayCities.map((city) => {
                        // Get marker icon based on flood risk
                        const icon = city.floodData?.risk
                            ? floodIcons[city.floodData.risk]
                            : floodIcons.default;

                        return (
                            <Marker
                                key={city.id}
                                position={[city.lat, city.lng]}
                                icon={icon}
                                eventHandlers={{
                                    click: () => onCityClick?.(city),
                                }}
                            >
                                <Popup>
                                    <div className="text-sm">
                                        <h3 className="font-bold text-base mb-1">{city.city}</h3>
                                        <div className="space-y-0.5">
                                            <p><span className="font-medium">Country:</span> {city.country}</p>
                                            {city.adminName && (
                                                <p><span className="font-medium">Region:</span> {city.adminName}</p>
                                            )}
                                            {city.population > 0 && (
                                                <p><span className="font-medium">Population:</span> {city.population.toLocaleString()}</p>
                                            )}
                                            {city.capital && (
                                                <p><span className="font-medium">Type:</span> Capital City ({city.capital})</p>
                                            )}

                                            {/* Flood Risk Information */}
                                            {city.floodData && (
                                                <div className="mt-2 pt-2 border-t border-gray-200">
                                                    <p className="font-semibold text-red-600 mb-1">🌊 Flood Information</p>
                                                    <p>
                                                        <span className="font-medium">Risk Level:</span>{' '}
                                                        <span className={`font-bold ${city.floodData.risk === 'high' ? 'text-red-600' :
                                                                city.floodData.risk === 'medium' ? 'text-yellow-600' :
                                                                    'text-green-600'
                                                            }`}>
                                                            {city.floodData.risk.toUpperCase()}
                                                        </span>
                                                    </p>
                                                    <p><span className="font-medium">Flood Type:</span> {city.floodData.floodType}</p>
                                                    <p><span className="font-medium">Last Flood:</span> {city.floodData.lastFlood}</p>
                                                    <p className="text-xs text-gray-600 mt-1">{city.floodData.description}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MarkerClusterGroup>

                {/* Warning overlay for too many results */}
                {hasMoreCities && (
                    <div className="leaflet-top leaflet-right" style={{ pointerEvents: 'none' }}>
                        <div className="leaflet-control" style={{
                            pointerEvents: 'auto',
                            background: 'rgba(255, 243, 205, 0.95)',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '500',
                            color: '#856404'
                        }}>
                            Showing {MAX_MARKERS.toLocaleString()} of {cities.length.toLocaleString()} cities
                        </div>
                    </div>
                )}
            </MapContainer>
        </div>
    );
}
