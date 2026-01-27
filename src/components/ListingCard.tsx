import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { SavedListing, ListingStatus } from '../types/listings';
import { LISTING_STATUS_LABELS, LISTING_STATUS_COLORS, PRICE_PER_M2_THRESHOLD, RATING_LABELS } from '../types/listings';
import { downloadCalendarEvent } from '../utils/calendar';

interface ListingCardProps {
    listing: SavedListing;
    onStatusChange: (id: string, status: ListingStatus) => void;
    onNegotiationChange: (id: string, percent: number | undefined) => void;
    onRatingChange: (id: string, field: 'ratingLocation' | 'ratingLayout' | 'ratingVibe', value: number | undefined) => void;
    onInvestmentCostChange: (id: string, cost: number | undefined) => void;
    onLocationChange: (id: string, coords: { latitude: number; longitude: number } | undefined) => void;
    onDelete: (id: string) => void;
    onCalculate: (listing: SavedListing) => void;
    onEditNotes: (listing: SavedListing) => void;
    onScheduleViewing: (listing: SavedListing) => void;
}

export function ListingCard({ listing, onStatusChange, onNegotiationChange, onRatingChange, onInvestmentCostChange, onLocationChange, onDelete, onCalculate, onEditNotes, onScheduleViewing }: ListingCardProps) {
    const { data } = listing;
    const [showLocationEditor, setShowLocationEditor] = useState(false);
    const [editCoords, setEditCoords] = useState<string>('');

    // Get current location (override takes precedence)
    const currentLocation = listing.locationOverride || (data.latitude && data.longitude
        ? { latitude: data.latitude, longitude: data.longitude }
        : undefined);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pl-PL', {
            style: 'currency',
            currency: 'PLN',
            maximumFractionDigits: 0,
        }).format(price);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('pl-PL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const formatDateTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('pl-PL', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const pricePerMeter = data.area ? Math.round(data.price / data.area) : null;

    // Calculate negotiated price per m²
    const negotiatedPrice = listing.negotiationPercent
        ? data.price * (1 - listing.negotiationPercent / 100)
        : data.price;
    const negotiatedPricePerMeter = data.area ? Math.round(negotiatedPrice / data.area) : null;

    // Determine price color:
    // Green: base price/m² < threshold
    // Yellow: base price/m² >= threshold but negotiated price/m² < threshold
    // Red: negotiated price/m² >= threshold
    const getPriceColor = (): string => {
        if (!pricePerMeter) return 'text-gray-500 dark:text-gray-400';
        if (pricePerMeter < PRICE_PER_M2_THRESHOLD) return 'text-green-600';
        if (negotiatedPricePerMeter && negotiatedPricePerMeter < PRICE_PER_M2_THRESHOLD) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getPriceBgColor = (): string => {
        if (!pricePerMeter) return 'bg-gray-50 dark:bg-gray-700';
        if (pricePerMeter < PRICE_PER_M2_THRESHOLD) return 'bg-green-50';
        if (negotiatedPricePerMeter && negotiatedPricePerMeter < PRICE_PER_M2_THRESHOLD) return 'bg-yellow-50';
        return 'bg-red-50';
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {data.title || 'Mieszkanie'}
                        </h3>
                        {data.address && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-400 truncate mt-1">
                                📍 {data.address}
                            </p>
                        )}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${LISTING_STATUS_COLORS[listing.status]}`}>
                        {LISTING_STATUS_LABELS[listing.status]}
                    </span>
                </div>

                {/* Viewing Details - shown whenever viewingDetails exists */}
                {listing.viewingDetails && (
                    <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/30 rounded-lg border border-orange-200 dark:border-orange-800">
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 text-orange-800 dark:text-orange-200 font-medium">
                                    <span>📅</span>
                                    <span className="capitalize">{formatDateTime(listing.viewingDetails.dateTime)}</span>
                                    {listing.status !== 'scheduled' && (
                                        <span className="text-xs text-orange-500 dark:text-orange-400">(umówione)</span>
                                    )}
                                </div>
                                {(listing.viewingDetails.agentName || listing.viewingDetails.agentPhone) && (
                                    <div className="mt-2 text-sm text-orange-700 dark:text-orange-300">
                                        {listing.viewingDetails.agentName && (
                                            <span className="mr-3">👤 {listing.viewingDetails.agentName}</span>
                                        )}
                                        {listing.viewingDetails.agentPhone && (
                                            <a
                                                href={`tel:${listing.viewingDetails.agentPhone}`}
                                                className="hover:underline"
                                            >
                                                📞 {listing.viewingDetails.agentPhone}
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-1">
                                <button
                                    onClick={() => onScheduleViewing(listing)}
                                    className="p-1.5 text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-800/50 rounded transition-colors"
                                    title="Edytuj termin"
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={() => downloadCalendarEvent(listing)}
                                    className="p-1.5 text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-800/50 rounded transition-colors"
                                    title="Dodaj do kalendarza"
                                >
                                    📥
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Show prompt to schedule when status is scheduled but no details */}
                {listing.status === 'scheduled' && !listing.viewingDetails && (
                    <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/30 rounded-lg border border-orange-200 dark:border-orange-800">
                        <button
                            onClick={() => onScheduleViewing(listing)}
                            className="w-full text-sm text-orange-700 dark:text-orange-300 hover:text-orange-800 dark:hover:text-orange-200 flex items-center justify-center gap-2"
                        >
                            <span>📅</span>
                            <span>Kliknij, aby ustawić termin oglądania</span>
                        </button>
                    </div>
                )}

                {/* Price */}
                <div className="mb-4">
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-primary-600">
                            {formatPrice(data.price)}
                        </span>
                        {listing.negotiationPercent && listing.negotiationPercent > 0 && (
                            <span className="text-lg text-gray-400 line-through">
                                → {formatPrice(negotiatedPrice)}
                            </span>
                        )}
                    </div>
                    {pricePerMeter && (
                        <div className={`mt-2 p-2 rounded-lg ${getPriceBgColor()}`}>
                            <span className={`text-sm font-medium ${getPriceColor()}`}>
                                {formatPrice(pricePerMeter)}/m²
                                {listing.negotiationPercent && listing.negotiationPercent > 0 && negotiatedPricePerMeter && (
                                    <span className="text-gray-500 dark:text-gray-400"> → </span>
                                )}
                                {listing.negotiationPercent && listing.negotiationPercent > 0 && negotiatedPricePerMeter && (
                                    <span className={getPriceColor()}>
                                        {formatPrice(negotiatedPricePerMeter)}/m²
                                    </span>
                                )}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                                (próg: {formatPrice(PRICE_PER_M2_THRESHOLD)}/m²)
                            </span>
                        </div>
                    )}
                </div>

                {/* Details */}
                <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {data.area && (
                        <span className="flex items-center gap-1">
                            <span className="text-gray-400">📐</span>
                            {data.area} m²
                        </span>
                    )}
                    {data.rooms && (
                        <span className="flex items-center gap-1">
                            <span className="text-gray-400">🚪</span>
                            {data.rooms} {data.rooms === 1 ? 'pokój' : data.rooms < 5 ? 'pokoje' : 'pokoi'}
                        </span>
                    )}
                    {data.floor && (
                        <span className="flex items-center gap-1">
                            <span className="text-gray-400">🏢</span>
                            Piętro {data.floor}
                        </span>
                    )}
                    {data.buildYear && (
                        <span className="flex items-center gap-1">
                            <span className="text-gray-400">📅</span>
                            {data.buildYear} r.
                        </span>
                    )}
                </div>

                {/* Location */}
                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">📍 Lokalizacja</span>
                        <button
                            onClick={() => {
                                if (currentLocation) {
                                    setEditCoords(`${currentLocation.latitude}, ${currentLocation.longitude}`);
                                } else {
                                    setEditCoords('');
                                }
                                setShowLocationEditor(!showLocationEditor);
                            }}
                            className="text-xs text-blue-600 hover:text-blue-700"
                        >
                            {showLocationEditor ? 'Anuluj' : currentLocation ? 'Zmień' : 'Dodaj'}
                        </button>
                    </div>

                    {currentLocation && !showLocationEditor && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                                {listing.locationOverride && (
                                    <span className="ml-1 text-blue-600">(zmieniono)</span>
                                )}
                            </span>
                            <a
                                href={`https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 hover:text-blue-700"
                            >
                                Otwórz mapę
                            </a>
                        </div>
                    )}

                    {!currentLocation && !showLocationEditor && (
                        <span className="text-xs text-gray-400">Brak lokalizacji</span>
                    )}

                    {showLocationEditor && (
                        <div className="space-y-2">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                Otwórz{' '}
                                <a
                                    href={`https://www.google.com/maps${data.address ? `/search/${encodeURIComponent(data.address)}` : ''}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline"
                                >
                                    Google Maps
                                </a>
                                , kliknij prawym przyciskiem myszy i skopiuj współrzędne:
                            </p>
                            <input
                                type="text"
                                placeholder="54.3520, 18.6466"
                                value={editCoords}
                                onChange={(e) => setEditCoords(e.target.value)}
                                className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:ring-1 focus:ring-blue-500"
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        const parts = editCoords.split(/[,\s]+/).filter(Boolean);
                                        if (parts.length >= 2) {
                                            const lat = parseFloat(parts[0]);
                                            const lng = parseFloat(parts[1]);
                                            if (!isNaN(lat) && !isNaN(lng)) {
                                                onLocationChange(listing.id, { latitude: lat, longitude: lng });
                                                setShowLocationEditor(false);
                                                setEditCoords('');
                                            }
                                        }
                                    }}
                                    className="flex-1 px-2 py-1 text-xs text-white bg-blue-600 hover:bg-blue-700 rounded"
                                >
                                    Zapisz
                                </button>
                                {listing.locationOverride && (
                                    <button
                                        onClick={() => {
                                            onLocationChange(listing.id, undefined);
                                            setShowLocationEditor(false);
                                        }}
                                        className="px-2 py-1 text-xs text-gray-600 dark:text-gray-400 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded"
                                    >
                                        Przywróć oryginał
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Notes section */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">📝 Notatki</span>
                        <button
                            onClick={() => onEditNotes(listing)}
                            className="text-xs text-primary-600 hover:text-primary-700"
                        >
                            {listing.notes ? 'Edytuj' : 'Dodaj'}
                        </button>
                    </div>
                    {listing.notes ? (
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                            {listing.notes}
                        </p>
                    ) : (
                        <p className="text-xs text-gray-400 italic">Brak notatek</p>
                    )}
                </div>

                {/* Source & Date */}
                <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                    <span className="capitalize">{data.source}</span>
                    <span>Dodano: {formatDate(listing.createdAt)}</span>
                </div>

                {/* Ratings */}
                <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                        Oceny (1-10)
                    </label>
                    <div className="space-y-2">
                        {(['ratingLocation', 'ratingLayout', 'ratingVibe'] as const).map((field) => (
                            <div key={field} className="flex items-center gap-2">
                                <span className="text-xs text-gray-500 dark:text-gray-400 w-20">{RATING_LABELS[field]}:</span>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                        <button
                                            key={num}
                                            type="button"
                                            onClick={() => onRatingChange(listing.id, field, listing[field] === num ? undefined : num)}
                                            className={`w-6 h-6 text-xs rounded transition-colors ${listing[field] === num
                                                ? num >= 8 ? 'bg-green-500 text-white' : num >= 5 ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'
                                                : listing[field] && listing[field]! >= num
                                                    ? 'bg-gray-300 text-gray-600 dark:text-gray-400'
                                                    : 'bg-gray-200 text-gray-400 hover:bg-gray-300'
                                                }`}
                                        >
                                            {num}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Average rating */}
                    {(listing.ratingLocation || listing.ratingLayout || listing.ratingVibe) && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Średnia: </span>
                            <span className="text-sm font-medium text-gray-700">
                                {(() => {
                                    const ratings = [
                                        listing.ratingLocation,
                                        listing.ratingLayout,
                                        listing.ratingVibe
                                    ].filter(Boolean) as number[];
                                    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
                                    return avg.toFixed(1);
                                })()}
                            </span>
                        </div>
                    )}
                </div>

                {/* Investment cost */}
                <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Szacowany koszt inwestycji przed wprowadzeniem
                    </label>
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            min="0"
                            step="1000"
                            value={listing.investmentCost || ''}
                            onChange={(e) => {
                                const value = e.target.value ? parseInt(e.target.value) : undefined;
                                onInvestmentCostChange(listing.id, value);
                            }}
                            placeholder="0"
                            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                        <span className="text-sm text-gray-500 dark:text-gray-400">PLN</span>
                    </div>
                    {listing.investmentCost && listing.investmentCost > 0 && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Całkowity koszt: {formatPrice(data.price + listing.investmentCost)}
                            {data.area && (
                                <span> ({formatPrice(Math.round((data.price + listing.investmentCost) / data.area))}/m²)</span>
                            )}
                        </p>
                    )}
                </div>

                {/* Negotiation slider */}
                <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Możliwość negocjacji: {listing.negotiationPercent || 0}%
                    </label>
                    <input
                        type="range"
                        min="0"
                        max="15"
                        step="1"
                        value={listing.negotiationPercent || 0}
                        onChange={(e) => {
                            const value = parseInt(e.target.value);
                            onNegotiationChange(listing.id, value > 0 ? value : undefined);
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>0%</span>
                        <span>15%</span>
                    </div>
                </div>

                {/* Status selector */}
                <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Status
                    </label>
                    <select
                        value={listing.status}
                        onChange={(e) => onStatusChange(listing.id, e.target.value as ListingStatus)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                        {Object.entries(LISTING_STATUS_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <a
                        href={data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 px-3 py-2 text-sm text-center text-gray-700 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Otwórz ogłoszenie
                    </a>
                    <button
                        onClick={() => onCalculate(listing)}
                        className="flex-1 px-3 py-2 text-sm text-center text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                    >
                        Oblicz kredyt
                    </button>
                    <button
                        onClick={() => onDelete(listing.id)}
                        className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Usuń"
                    >
                        🗑️
                    </button>
                </div>

                {/* Linked mortgage */}
                {listing.linkedMortgageId && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                        <Link
                            to={`/details/${listing.linkedMortgageId}`}
                            className="text-sm text-primary-600 hover:text-primary-700"
                        >
                            Zobacz powiązaną kalkulację →
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
