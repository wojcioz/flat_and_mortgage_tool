import type { ScraperPlugin, ScraperResult, ScrapedListingData } from './types';
import { otodomScraper } from './otodom';
import { adresowoScraper } from './adresowo';
import { trojmiastoScraper } from './trojmiasto';

// Registry of all available scraper plugins
const scraperPlugins: ScraperPlugin[] = [
    otodomScraper,
    adresowoScraper,
    trojmiastoScraper,
    // Add more plugins here as needed:
    // olxScraper,
    // morizonScraper,
    // etc.
];

/**
 * Find the appropriate scraper plugin for a given URL
 */
export function findScraperForUrl(url: string): ScraperPlugin | null {
    for (const plugin of scraperPlugins) {
        for (const pattern of plugin.urlPatterns) {
            if (pattern.test(url)) {
                return plugin;
            }
        }
    }
    return null;
}

/**
 * Get list of all supported sites
 */
export function getSupportedSites(): { name: string; displayName: string }[] {
    return scraperPlugins.map(p => ({
        name: p.name,
        displayName: p.displayName,
    }));
}

/**
 * Fetch and scrape a listing URL
 * Uses a CORS proxy to fetch the content
 */
export async function scrapeListing(url: string): Promise<ScraperResult> {
    // Validate URL
    try {
        new URL(url);
    } catch {
        return { success: false, error: 'Nieprawidłowy adres URL' };
    }

    // Find appropriate scraper
    const scraper = findScraperForUrl(url);
    if (!scraper) {
        return {
            success: false,
            error: `Nieobsługiwana strona. Obsługiwane: ${scraperPlugins.map(p => p.displayName).join(', ')}`
        };
    }

    try {
        // Use our backend proxy to avoid CORS issues
        const apiBase = import.meta.env.VITE_API_URL?.replace('/api/listings', '') || '';
        const proxyUrl = `${apiBase}/api/proxy?url=${encodeURIComponent(url)}`;

        const response = await fetch(proxyUrl);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const html = await response.text();

        if (!html || html.length < 100) {
            throw new Error('Otrzymano pustą odpowiedź ze strony');
        }

        const data = scraper.parse(html, url);

        if (!data) {
            return {
                success: false,
                error: 'Nie udało się odczytać danych z ogłoszenia. Sprawdź czy link jest poprawny.'
            };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Scraping error:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Błąd podczas pobierania danych'
        };
    }
}

// Re-export types
export type { ScraperPlugin, ScraperResult, ScrapedListingData };
