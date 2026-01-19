import { useEffect, useRef, useState } from 'react';
import type { SavedListing } from '../types/listings';
import { PRICE_PER_M2_THRESHOLD } from '../types/listings';

// Leaflet types - we load Leaflet dynamically from CDN
interface LeafletMap {
    setView(center: [number, number], zoom: number): LeafletMap;
    fitBounds(bounds: [number, number][], options?: { padding: [number, number] }): LeafletMap;
    remove(): void;
}

interface LeafletMarker {
    addTo(map: LeafletMap): LeafletMarker;
    bindPopup(content: string): LeafletMarker;
    on(event: string, handler: () => void): LeafletMarker;
    remove(): void;
}

interface LeafletDivIcon {
    // Marker icon
}

interface LeafletStatic {
    map(element: HTMLElement): LeafletMap;
    tileLayer(url: string, options: { attribution: string }): { addTo(map: LeafletMap): void };
    marker(latlng: [number, number], options?: { icon: LeafletDivIcon }): LeafletMarker;
    divIcon(options: {
        className: string;
        html: string;
        iconSize: [number, number];
        iconAnchor: [number, number];
        popupAnchor: [number, number];
    }): LeafletDivIcon;
}

declare global {
    interface Window {
        L: LeafletStatic;
    }
}

interface ListingsMapProps {
    listings: SavedListing[];
    onListingClick?: (listing: SavedListing) => void;
}

// Get location for a listing (override takes precedence)
function getListingLocation(listing: SavedListing): { lat: number; lng: number } | null {
    if (listing.locationOverride) {
        return { lat: listing.locationOverride.latitude, lng: listing.locationOverride.longitude };
    }
    if (listing.data.latitude && listing.data.longitude) {
        return { lat: listing.data.latitude, lng: listing.data.longitude };
    }
    return null;
}

// Get marker color based on price per m²
function getMarkerColor(listing: SavedListing): string {
    const { data } = listing;
    if (!data.area) return '#6B7280'; // gray

    const pricePerMeter = data.price / data.area;
    const negotiatedPrice = listing.negotiationPercent
        ? data.price * (1 - listing.negotiationPercent / 100)
        : data.price;
    const negotiatedPricePerMeter = negotiatedPrice / data.area;

    if (pricePerMeter < PRICE_PER_M2_THRESHOLD) return '#16A34A'; // green
    if (negotiatedPricePerMeter < PRICE_PER_M2_THRESHOLD) return '#CA8A04'; // yellow
    return '#DC2626'; // red
}

// Format price for popup
function formatPrice(price: number): string {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: 0,
    }).format(price);
}

export function ListingsMap({ listings, onListingClick }: ListingsMapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<LeafletMap | null>(null);
    const markersRef = useRef<LeafletMarker[]>([]);
    const [leafletLoaded, setLeafletLoaded] = useState(false);
    const [selectedListing, setSelectedListing] = useState<SavedListing | null>(null);

    // Load Leaflet CSS and JS dynamically
    useEffect(() => {
        if (window.L) {
            setLeafletLoaded(true);
            return;
        }

        // Add Leaflet CSS
        const cssLink = document.createElement('link');
        cssLink.rel = 'stylesheet';
        cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        cssLink.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
        cssLink.crossOrigin = '';
        document.head.appendChild(cssLink);

        // Add Leaflet JS
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
        script.crossOrigin = '';
        script.onload = () => setLeafletLoaded(true);
        document.head.appendChild(script);

        return () => {
            // Cleanup is optional since we want to keep Leaflet loaded
        };
    }, []);

    // Initialize map
    useEffect(() => {
        if (!leafletLoaded || !mapRef.current || mapInstanceRef.current) return;

        const L = window.L;

        // Default to Poland center
        const map = L.map(mapRef.current).setView([52.0, 19.0], 6);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        mapInstanceRef.current = map;

        return () => {
            map.remove();
            mapInstanceRef.current = null;
        };
    }, [leafletLoaded]);

    // Update markers when listings change
    useEffect(() => {
        if (!leafletLoaded || !mapInstanceRef.current) return;

        const L = window.L;
        const map = mapInstanceRef.current;

        // Clear existing markers
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        // Get listings with locations
        const listingsWithLocation = listings
            .map(listing => ({ listing, location: getListingLocation(listing) }))
            .filter((item): item is { listing: SavedListing; location: { lat: number; lng: number } } =>
                item.location !== null
            );

        if (listingsWithLocation.length === 0) return;

        // Add markers
        const bounds: [number, number][] = [];

        listingsWithLocation.forEach(({ listing, location }) => {
            const color = getMarkerColor(listing);
            const pricePerMeter = listing.data.area
                ? Math.round(listing.data.price / listing.data.area)
                : null;

            // Create custom icon
            const icon = L.divIcon({
                className: 'custom-marker',
                html: `
                    <div style="
                        background-color: ${color};
                        width: 32px;
                        height: 32px;
                        border-radius: 50% 50% 50% 0;
                        transform: rotate(-45deg);
                        border: 2px solid white;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    ">
                        <span style="
                            transform: rotate(45deg);
                            color: white;
                            font-size: 10px;
                            font-weight: bold;
                        ">🏠</span>
                    </div>
                `,
                iconSize: [32, 32],
                iconAnchor: [16, 32],
                popupAnchor: [0, -32],
            });

            const marker = L.marker([location.lat, location.lng], { icon })
                .addTo(map);

            // Create popup content
            const popupContent = `
                <div style="min-width: 200px; font-family: system-ui, sans-serif;">
                    <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #111;">
                        ${listing.data.title || 'Mieszkanie'}
                    </h3>
                    ${listing.data.address ? `<p style="margin: 0 0 8px 0; font-size: 12px; color: #666;">📍 ${listing.data.address}</p>` : ''}
                    <p style="margin: 0 0 4px 0; font-size: 16px; font-weight: 700; color: #2563eb;">
                        ${formatPrice(listing.data.price)}
                    </p>
                    ${pricePerMeter ? `<p style="margin: 0 0 8px 0; font-size: 12px; color: ${color}; font-weight: 500;">${formatPrice(pricePerMeter)}/m²</p>` : ''}
                    <div style="display: flex; gap: 8px; font-size: 12px; color: #666; margin-bottom: 8px;">
                        ${listing.data.area ? `<span>📐 ${listing.data.area} m²</span>` : ''}
                        ${listing.data.rooms ? `<span>🚪 ${listing.data.rooms} pok.</span>` : ''}
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a href="${listing.data.url}" target="_blank" rel="noopener" 
                           style="font-size: 12px; color: #2563eb; text-decoration: none;">
                            Otwórz ogłoszenie →
                        </a>
                    </div>
                </div>
            `;

            marker.bindPopup(popupContent);

            marker.on('click', () => {
                setSelectedListing(listing);
                if (onListingClick) {
                    onListingClick(listing);
                }
            });

            markersRef.current.push(marker);
            bounds.push([location.lat, location.lng]);
        });

        // Fit map to show all markers
        if (bounds.length > 0) {
            if (bounds.length === 1) {
                map.setView(bounds[0], 14);
            } else {
                map.fitBounds(bounds, { padding: [50, 50] });
            }
        }
    }, [leafletLoaded, listings, onListingClick]);

    // Count listings with/without location
    const listingsWithLocation = listings.filter(l => getListingLocation(l) !== null);
    const listingsWithoutLocation = listings.length - listingsWithLocation.length;

    if (!leafletLoaded) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-500">Ładowanie mapy...</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Map info bar */}
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-600">
                        <span className="font-medium">{listingsWithLocation.length}</span> na mapie
                    </span>
                    {listingsWithoutLocation > 0 && (
                        <span className="text-gray-400">
                            ({listingsWithoutLocation} bez lokalizacji)
                        </span>
                    )}
                </div>
                {/* Legend */}
                <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-green-600"></span>
                        <span className="text-gray-600">&lt; {formatPrice(PRICE_PER_M2_THRESHOLD)}/m²</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-yellow-600"></span>
                        <span className="text-gray-600">po negocjacji</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-red-600"></span>
                        <span className="text-gray-600">&gt; {formatPrice(PRICE_PER_M2_THRESHOLD)}/m²</span>
                    </div>
                </div>
            </div>

            {/* Map container */}
            <div
                ref={mapRef}
                className="w-full h-[600px]"
                style={{ zIndex: 0 }}
            />

            {/* Selected listing info */}
            {selectedListing && (
                <div className="px-4 py-3 bg-blue-50 border-t border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-sm font-medium text-gray-900">
                                {selectedListing.data.title || 'Mieszkanie'}
                            </span>
                            <span className="text-sm text-gray-500 ml-2">
                                {formatPrice(selectedListing.data.price)}
                            </span>
                        </div>
                        <button
                            onClick={() => setSelectedListing(null)}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
