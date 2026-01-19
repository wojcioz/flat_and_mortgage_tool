// Scraper plugin types

export interface ScrapedListingData {
    price: number;
    address?: string;
    area?: number;
    rooms?: number;
    floor?: string;
    buildYear?: number;
    title?: string;
    url: string;
    source: string;
    // Geolocation
    latitude?: number;
    longitude?: number;
}

export interface ScraperPlugin {
    // Plugin name/identifier
    name: string;
    // Display name for UI
    displayName: string;
    // URL patterns this scraper handles (regex)
    urlPatterns: RegExp[];
    // Extract data from HTML content
    parse(html: string, url: string): ScrapedListingData | null;
}

export interface ScraperResult {
    success: boolean;
    data?: ScrapedListingData;
    error?: string;
}
