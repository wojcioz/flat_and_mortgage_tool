import { useState } from 'react';
import { scrapeListing, getSupportedSites } from '../scrapers';
import type { ScrapedListingData } from '../scrapers/types';

interface AddListingFormProps {
    onAdd: (data: ScrapedListingData, notes: string, negotiationPercent?: number) => void;
    onCancel: () => void;
}

export function AddListingForm({ onAdd, onCancel }: AddListingFormProps) {
    const [url, setUrl] = useState('');
    const [notes, setNotes] = useState('');
    const [negotiationPercent, setNegotiationPercent] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewData, setPreviewData] = useState<ScrapedListingData | null>(null);

    const supportedSites = getSupportedSites();

    const handleFetch = async () => {
        if (!url.trim()) {
            setError('Wprowadź adres URL ogłoszenia');
            return;
        }

        setIsLoading(true);
        setError(null);

        const result = await scrapeListing(url.trim());

        setIsLoading(false);

        if (result.success && result.data) {
            setPreviewData(result.data);
        } else {
            setError(result.error || 'Nie udało się pobrać danych');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (previewData) {
            onAdd(previewData, notes, negotiationPercent > 0 ? negotiationPercent : undefined);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pl-PL', {
            style: 'currency',
            currency: 'PLN',
            maximumFractionDigits: 0,
        }).format(price);
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Dodaj nowe mieszkanie
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* URL input */}
                <div>
                    <label htmlFor="listing-url" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Link do ogłoszenia
                    </label>
                    <div className="flex gap-2">
                        <input
                            id="listing-url"
                            type="url"
                            value={url}
                            onChange={(e) => {
                                setUrl(e.target.value);
                                setPreviewData(null);
                                setError(null);
                            }}
                            placeholder="https://www.otodom.pl/pl/oferta/..."
                            className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            onClick={handleFetch}
                            disabled={isLoading || !url.trim()}
                            className="px-4 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Pobieranie...
                                </span>
                            ) : (
                                'Pobierz dane'
                            )}
                        </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        Obsługiwane serwisy: {supportedSites.join(', ')}
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Preview */}
                {previewData && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <h3 className="font-medium text-green-800 mb-2">Pobrane dane:</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            {previewData.title && (
                                <div className="col-span-2">
                                    <span className="text-gray-600">Tytuł:</span>{' '}
                                    <span className="text-gray-900">{previewData.title}</span>
                                </div>
                            )}
                            <div>
                                <span className="text-gray-600">Cena:</span>{' '}
                                <span className="font-semibold text-green-700">{formatPrice(previewData.price)}</span>
                            </div>
                            {previewData.area && (
                                <div>
                                    <span className="text-gray-600">Powierzchnia:</span>{' '}
                                    <span className="text-gray-900">{previewData.area} m²</span>
                                </div>
                            )}
                            {previewData.rooms && (
                                <div>
                                    <span className="text-gray-600">Pokoje:</span>{' '}
                                    <span className="text-gray-900">{previewData.rooms}</span>
                                </div>
                            )}
                            {previewData.address && (
                                <div className="col-span-2">
                                    <span className="text-gray-600">Lokalizacja:</span>{' '}
                                    <span className="text-gray-900">{previewData.address}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Negotiation estimate */}
                {previewData && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Szacowana możliwość negocjacji: {negotiationPercent}%
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="15"
                            step="1"
                            value={negotiationPercent}
                            onChange={(e) => setNegotiationPercent(parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>0% (brak negocjacji)</span>
                            <span>15% (duży margines)</span>
                        </div>
                    </div>
                )}

                {/* Notes */}
                <div>
                    <label htmlFor="listing-notes" className="block text-sm font-medium text-gray-700 mb-1">
                        Notatki (opcjonalne)
                    </label>
                    <textarea
                        id="listing-notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Dodaj swoje uwagi o tym mieszkaniu..."
                        rows={3}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                    />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Anuluj
                    </button>
                    <button
                        type="submit"
                        disabled={!previewData}
                        className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Dodaj do listy
                    </button>
                </div>
            </form>
        </div>
    );
}
