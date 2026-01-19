import { useState } from 'react';
import { scrapeListing, getSupportedSites, type ScrapedListingData } from '../scrapers';

interface ListingScraperProps {
    onDataLoaded: (data: ScrapedListingData) => void;
}

export function ListingScraper({ onDataLoaded }: ListingScraperProps) {
    const [url, setUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [scrapedData, setScrapedData] = useState<ScrapedListingData | null>(null);

    const supportedSites = getSupportedSites();

    const handleScrape = async () => {
        if (!url.trim()) {
            setError('Wprowadź adres URL ogłoszenia');
            return;
        }

        setIsLoading(true);
        setError(null);
        setScrapedData(null);

        const result = await scrapeListing(url);

        setIsLoading(false);

        if (result.success && result.data) {
            setScrapedData(result.data);
            setError(null);
        } else {
            setError(result.error || 'Nieznany błąd');
            setScrapedData(null);
        }
    };

    const handleApply = () => {
        if (scrapedData) {
            onDataLoaded(scrapedData);
            // Optionally clear the form after applying
            // setUrl('');
            // setScrapedData(null);
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pl-PL', {
            style: 'currency',
            currency: 'PLN',
            maximumFractionDigits: 0,
        }).format(value);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-100 rounded-lg">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Importuj z ogłoszenia</h3>
                    <p className="text-sm text-gray-500">
                        Wklej link do ogłoszenia, aby automatycznie pobrać cenę
                    </p>
                </div>
            </div>

            {/* Supported sites */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600">
                    <span className="font-medium">Obsługiwane portale:</span>{' '}
                    {supportedSites.map(s => s.displayName).join(', ')}
                </p>
            </div>

            {/* URL Input */}
            <div className="flex gap-2">
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.otodom.pl/pl/oferta/..."
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-purple-500 focus:ring-purple-500"
                    disabled={isLoading}
                />
                <button
                    onClick={handleScrape}
                    disabled={isLoading || !url.trim()}
                    className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Pobieranie...
                        </>
                    ) : (
                        <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Pobierz dane
                        </>
                    )}
                </button>
            </div>

            {/* Error message */}
            {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700 flex items-center gap-2">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        {error}
                    </p>
                </div>
            )}

            {/* Scraped data preview */}
            {scrapedData && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="font-medium text-green-800">Dane pobrane pomyślnie</span>
                            </div>

                            {scrapedData.title && (
                                <p className="text-sm text-gray-700 mb-2 font-medium">{scrapedData.title}</p>
                            )}

                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Cena:</span>
                                    <span className="font-bold text-green-700">{formatCurrency(scrapedData.price)}</span>
                                </div>
                                {scrapedData.address && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Lokalizacja:</span>
                                        <span className="text-gray-900">{scrapedData.address}</span>
                                    </div>
                                )}
                                {scrapedData.area && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Powierzchnia:</span>
                                        <span className="text-gray-900">{scrapedData.area} m²</span>
                                    </div>
                                )}
                                {scrapedData.rooms && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Pokoje:</span>
                                        <span className="text-gray-900">{scrapedData.rooms}</span>
                                    </div>
                                )}
                                {scrapedData.buildYear && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Rok budowy:</span>
                                        <span className="text-gray-900">{scrapedData.buildYear}</span>
                                    </div>
                                )}
                            </div>

                            <p className="text-xs text-gray-500 mt-2">
                                Źródło: {scrapedData.source}
                            </p>
                        </div>

                        <button
                            onClick={handleApply}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors text-sm whitespace-nowrap"
                        >
                            Zastosuj cenę
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
