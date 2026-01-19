import type { ScraperPlugin, ScrapedListingData } from './types';

/**
 * Parse price from text like "749 000 zł" or "749000"
 */
function parsePrice(text: string): number | null {
    const cleaned = text.replace(/[^\d]/g, '');
    const price = parseInt(cleaned);
    return isNaN(price) ? null : price;
}

/**
 * Parse area from text like "51 m²" or "51,81 m2"
 */
function parseArea(text: string): number | null {
    const match = text.match(/([\d,\.]+)\s*m/i);
    if (!match) return null;
    const area = parseFloat(match[1].replace(',', '.'));
    return isNaN(area) ? null : area;
}

/**
 * Parse floor from text like "1 / winda" or "Piętro 3"
 */
function parseFloor(text: string): string | null {
    // Match patterns like "1 / winda", "3", "parter"
    const match = text.match(/^(\d+|parter)/i);
    if (match) return match[1].toLowerCase();
    return null;
}

/**
 * Parse build year from text like "1976" or "Rok budowy 1976"
 */
function parseBuildYear(text: string): number | null {
    const match = text.match(/(\d{4})/);
    if (!match) return null;
    const year = parseInt(match[1]);
    // Sanity check - building years should be reasonable
    if (year < 1800 || year > new Date().getFullYear() + 5) return null;
    return year;
}

/**
 * Extract coordinates from various HTML patterns
 */
function extractCoordinates(html: string): { latitude?: number; longitude?: number } {
    let latitude: number | undefined;
    let longitude: number | undefined;

    // Pattern 1: meta tags
    const latMeta = html.match(/<meta[^>]*(?:property|name)=["'](?:place:location:latitude|geo\.position:latitude|ICBM)[^>]*content=["']([^"']+)["']/i);
    const lngMeta = html.match(/<meta[^>]*(?:property|name)=["'](?:place:location:longitude|geo\.position:longitude)[^>]*content=["']([^"']+)["']/i);

    if (latMeta) latitude = parseFloat(latMeta[1]);
    if (lngMeta) longitude = parseFloat(lngMeta[1]);

    // Pattern 2: data attributes on elements (common in map widgets)
    if (!latitude || !longitude) {
        const dataLat = html.match(/data-lat(?:itude)?=["']([^"']+)["']/i);
        const dataLng = html.match(/data-(?:lng|lon|longitude)=["']([^"']+)["']/i);
        if (dataLat) latitude = parseFloat(dataLat[1]);
        if (dataLng) longitude = parseFloat(dataLng[1]);
    }

    // Pattern 3: Google Maps URL
    if (!latitude || !longitude) {
        const mapUrl = html.match(/maps\.google\.[^"']*[@=](-?\d+\.\d+),(-?\d+\.\d+)/);
        if (mapUrl) {
            latitude = parseFloat(mapUrl[1]);
            longitude = parseFloat(mapUrl[2]);
        }
    }

    // Pattern 4: JSON object in script tags
    if (!latitude || !longitude) {
        const coordJson = html.match(/"(?:lat|latitude)":\s*(-?\d+\.?\d*)[^}]*"(?:lng|lon|longitude)":\s*(-?\d+\.?\d*)/i);
        if (coordJson) {
            latitude = parseFloat(coordJson[1]);
            longitude = parseFloat(coordJson[2]);
        }
    }

    // Pattern 5: Reverse order in JSON
    if (!latitude || !longitude) {
        const coordJsonReverse = html.match(/"(?:lng|lon|longitude)":\s*(-?\d+\.?\d*)[^}]*"(?:lat|latitude)":\s*(-?\d+\.?\d*)/i);
        if (coordJsonReverse) {
            longitude = parseFloat(coordJsonReverse[1]);
            latitude = parseFloat(coordJsonReverse[2]);
        }
    }

    // Validate coordinates are in reasonable range for Poland
    if (latitude && (latitude < 49 || latitude > 55)) latitude = undefined;
    if (longitude && (longitude < 14 || longitude > 25)) longitude = undefined;

    return { latitude, longitude };
}

/**
 * Adresowo.pl scraper plugin
 * Extracts property data from HTML content
 */
export const adresowoScraper: ScraperPlugin = {
    name: 'adresowo',
    displayName: 'Adresowo.pl',
    urlPatterns: [
        /^https?:\/\/(www\.)?adresowo\.pl\/o\//,
    ],

    parse(html: string, url: string): ScrapedListingData | null {
        try {
            // Try JSON-LD first
            const jsonLdResult = parseJsonLd(html, url);
            if (jsonLdResult) return jsonLdResult;

            // Fallback to HTML parsing
            return parseHtml(html, url);
        } catch (error) {
            console.error('Adresowo: Error parsing:', error);
            return null;
        }
    }
};

/**
 * Parse JSON-LD structured data if available
 */
function parseJsonLd(html: string, url: string): ScrapedListingData | null {
    try {
        const jsonLdMatch = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
        if (!jsonLdMatch) return null;

        // Also try to extract coordinates from meta tags or data attributes
        const { latitude, longitude } = extractCoordinates(html);

        for (const match of jsonLdMatch) {
            const content = match.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
            if (!content) continue;

            try {
                const jsonLd = JSON.parse(content[1]);

                // Look for Product or RealEstateListing type
                if (jsonLd['@type'] === 'Product' || jsonLd['@type'] === 'RealEstateListing' || jsonLd['@type'] === 'Apartment') {
                    const price = jsonLd.offers?.price;

                    // Try to get geo from JSON-LD if not found in meta tags
                    const lat = latitude ?? (jsonLd.geo?.latitude ? parseFloat(jsonLd.geo.latitude) : undefined);
                    const lng = longitude ?? (jsonLd.geo?.longitude ? parseFloat(jsonLd.geo.longitude) : undefined);

                    if (price) {
                        return {
                            price: Number(price),
                            address: jsonLd.address?.streetAddress || jsonLd.name,
                            area: jsonLd.floorSize?.value ? parseFloat(jsonLd.floorSize.value) : undefined,
                            rooms: jsonLd.numberOfRooms ? parseInt(jsonLd.numberOfRooms) : undefined,
                            title: jsonLd.name,
                            url,
                            source: 'adresowo',
                            latitude: lat,
                            longitude: lng,
                        };
                    }
                }
            } catch {
                // Continue to next JSON-LD block
            }
        }
    } catch (error) {
        console.log('Adresowo: No valid JSON-LD found');
    }
    return null;
}

/**
 * Parse data from HTML structure
 */
function parseHtml(html: string, url: string): ScrapedListingData | null {
    let price: number | null = null;
    let area: number | null = null;
    let rooms: number | null = null;
    let floor: string | undefined;
    let buildYear: number | undefined;
    let address: string | undefined;
    let title: string | undefined;

    // Extract title from page - look for h1 or meta title
    // Title pattern: "Gdańsk Wrzeszcz ul. Juliusza Słowackiego 3-pokojowe mieszkanie na sprzedaż"
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
        title = titleMatch[1]
            .replace(/\s*\|\s*adresowo\.pl.*/i, '')
            .replace(/\s*-\s*adresowo\.pl.*/i, '')
            .trim();
    }

    // Extract address from URL or title
    // URL pattern: mieszkanie-gdansk-wrzeszcz-ul-juliusza-slowackiego-3-pokojowe-e7v7h5
    const urlMatch = url.match(/\/o\/mieszkanie-([^\/]+)/);
    if (urlMatch) {
        const urlParts = urlMatch[1]
            .replace(/-\d+-pok.*$/, '') // Remove room count and ID
            .replace(/-[a-z0-9]{6,}$/, '') // Remove ID at end
            .split('-');

        // Capitalize and format
        const formatted = urlParts.map(part => {
            if (part === 'ul') return 'ul.';
            if (part === 'al') return 'al.';
            return part.charAt(0).toUpperCase() + part.slice(1);
        }).join(' ');

        address = formatted;
    }

    // Look for price - common patterns in adresowo
    // Pattern: "Cena 749 000 zł" or "749 000 zł"
    const pricePatterns = [
        /Cena\s*([\d\s]+)\s*zł/i,
        /(\d[\d\s]+)\s*zł(?!\s*\/m)/i, // Match price but not price per m²
        /"price":\s*"?([\d\s]+)"?/i,
    ];

    for (const pattern of pricePatterns) {
        const match = html.match(pattern);
        if (match) {
            price = parsePrice(match[1]);
            if (price && price > 10000) break; // Reasonable minimum price
        }
    }

    // Look for area - "Powierzchnia 51 m²" or "51 m²"
    const areaPatterns = [
        /Powierzchnia\s*([\d,\.]+)\s*m/i,
        /(\d+[,\.]?\d*)\s*m²/i,
        /"floorSize"[^}]*"value":\s*"?([\d,\.]+)"?/i,
    ];

    for (const pattern of areaPatterns) {
        const match = html.match(pattern);
        if (match) {
            area = parseArea(match[1] + ' m²');
            if (area && area > 5 && area < 1000) break; // Reasonable area range
        }
    }

    // Look for rooms in title/URL or content
    const roomsPatterns = [
        /(\d+)\s*-?\s*pokojow/i,
        /(\d+)\s*pok[oó]/i,
        /liczba\s*pokoi[:\s]*(\d+)/i,
    ];

    for (const pattern of roomsPatterns) {
        const match = html.match(pattern);
        if (match) {
            rooms = parseInt(match[1]);
            if (rooms && rooms >= 1 && rooms <= 20) break;
        }
    }

    // Look for floor - "Piętro 1 / winda" or "1 piętro"
    const floorPatterns = [
        /Piętro\s*(\d+|parter)/i,
        /(\d+)\s*(?:\/|piętro)/i,
    ];

    for (const pattern of floorPatterns) {
        const match = html.match(pattern);
        if (match) {
            floor = parseFloor(match[1]) || match[1];
            break;
        }
    }

    // Look for build year - "Rok budowy 1976" or just year
    const yearPatterns = [
        /Rok\s*budowy\s*(\d{4})/i,
        /z\s*(\d{4})\s*roku/i,
        /budynek\s*z\s*(\d{4})/i,
    ];

    for (const pattern of yearPatterns) {
        const match = html.match(pattern);
        if (match) {
            buildYear = parseBuildYear(match[1]) || undefined;
            if (buildYear) break;
        }
    }

    // Validate we have minimum required data
    if (!price) {
        console.error('Adresowo: No price found');
        return null;
    }

    // Extract coordinates
    const { latitude, longitude } = extractCoordinates(html);

    return {
        price,
        address,
        area: area || undefined,
        rooms: rooms || undefined,
        floor,
        buildYear,
        title,
        url,
        source: 'adresowo',
        latitude,
        longitude,
    };
}
