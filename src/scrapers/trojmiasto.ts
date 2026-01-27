import type { ScraperPlugin, ScrapedListingData } from './types';

/**
 * Parse price from text like "749 000 zł" or "749000"
 */
function parsePrice(text: string): number | null {
    const cleaned = text.replace(/[^\d]/g, '');
    const price = parseInt(cleaned);
    return isNaN(price) || price < 10000 ? null : price;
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
 * Parse build year from text
 */
function parseBuildYear(text: string): number | null {
    const match = text.match(/(\d{4})/);
    if (!match) return null;
    const year = parseInt(match[1]);
    if (year < 1800 || year > new Date().getFullYear() + 5) return null;
    return year;
}

/**
 * Extract coordinates from trojmiasto.pl page
 */
function extractCoordinates(html: string): { latitude?: number; longitude?: number } {
    let latitude: number | undefined;
    let longitude: number | undefined;

    // Pattern 1: Look for map initialization with lat/lng
    const mapInit = html.match(/(?:lat|latitude)['":\s]+(-?\d+\.?\d*)[^}]*(?:lng|lon|longitude)['":\s]+(-?\d+\.?\d*)/i);
    if (mapInit) {
        latitude = parseFloat(mapInit[1]);
        longitude = parseFloat(mapInit[2]);
    }

    // Pattern 2: Reverse order
    if (!latitude || !longitude) {
        const mapInitReverse = html.match(/(?:lng|lon|longitude)['":\s]+(-?\d+\.?\d*)[^}]*(?:lat|latitude)['":\s]+(-?\d+\.?\d*)/i);
        if (mapInitReverse) {
            longitude = parseFloat(mapInitReverse[1]);
            latitude = parseFloat(mapInitReverse[2]);
        }
    }

    // Pattern 3: data-lat data-lng attributes
    if (!latitude || !longitude) {
        const dataLat = html.match(/data-lat(?:itude)?=["']([^"']+)["']/i);
        const dataLng = html.match(/data-(?:lng|lon|longitude)=["']([^"']+)["']/i);
        if (dataLat) latitude = parseFloat(dataLat[1]);
        if (dataLng) longitude = parseFloat(dataLng[1]);
    }

    // Pattern 4: OpenStreetMap or Google Maps embed
    if (!latitude || !longitude) {
        const coordMatch = html.match(/center=(-?\d+\.?\d*)[,%](-?\d+\.?\d*)/i);
        if (coordMatch) {
            latitude = parseFloat(coordMatch[1]);
            longitude = parseFloat(coordMatch[2]);
        }
    }

    // Pattern 5: JSON with coordinates
    if (!latitude || !longitude) {
        const jsonCoords = html.match(/"coordinates":\s*\[(-?\d+\.?\d*),\s*(-?\d+\.?\d*)\]/i);
        if (jsonCoords) {
            // GeoJSON format is [lng, lat]
            longitude = parseFloat(jsonCoords[1]);
            latitude = parseFloat(jsonCoords[2]);
        }
    }

    // Validate coordinates are in reasonable range for Poland
    if (latitude && (latitude < 49 || latitude > 55)) latitude = undefined;
    if (longitude && (longitude < 14 || longitude > 25)) longitude = undefined;

    return { latitude, longitude };
}

/**
 * Parse trojmiasto.pl listing from HTML
 */
function parseTrojmiastoListing(html: string, url: string): ScrapedListingData | null {
    try {
        let price: number | null = null;
        let title: string | undefined;
        let address: string | undefined;
        let area: number | undefined;
        let rooms: number | undefined;
        let floor: string | undefined;
        let buildYear: number | undefined;

        // Try to extract from JSON-LD first (most reliable)
        const jsonLdMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([^<]*"@type"\s*:\s*"Product"[^<]*)<\/script>/i);
        if (jsonLdMatch) {
            try {
                const jsonLd = JSON.parse(jsonLdMatch[1]);
                if (jsonLd.offers?.price) {
                    price = parseInt(String(jsonLd.offers.price).replace(/[^\d]/g, ''));
                }
                if (jsonLd.name) {
                    title = jsonLd.name;
                }
            } catch (e) {
                // JSON parse failed, continue with HTML parsing
            }
        }

        // Extract title from <h1> or og:title if not found in JSON-LD
        if (!title) {
            const titleMatch = html.match(/<h1[^>]*class="[^"]*ogl__title[^"]*"[^>]*>([^<]+)<\/h1>/i) ||
                html.match(/<h1[^>]*>([^<]+)<\/h1>/i) ||
                html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i);
            if (titleMatch) {
                title = titleMatch[1].trim();
            }
        }

        // Extract price from HTML if not found in JSON-LD
        if (!price || price < 50000) {
            // Best pattern: <span class="currency">939 000 zł</span>
            const currencyMatch = html.match(/<span[^>]*class="currency"[^>]*>([^<]+)<\/span>/i);
            if (currencyMatch) {
                price = parsePrice(currencyMatch[1]);
            }
        }

        // Fallback: xogField--cena
        if (!price || price < 50000) {
            const xogFieldMatch = html.match(/class="xogField xogField--cena"[^>]*>[\s\S]*?<span>([^<]+)<\/span>/i);
            if (xogFieldMatch) {
                price = parsePrice(xogFieldMatch[1]);
            }
        }

        // Last resort: any price-like pattern
        if (!price || price < 50000) {
            const genericMatch = html.match(/(\d{3}[\s\u00a0]*\d{3})\s*zł/i);
            if (genericMatch) {
                price = parsePrice(genericMatch[1]);
            }
        }

        // Extract address/location
        const addressPatterns = [
            /<span[^>]*class="[^"]*ogl__location[^"]*"[^>]*>([^<]+)<\/span>/i,
            /<div[^>]*class="[^"]*location[^"]*"[^>]*>([^<]+)<\/div>/i,
            /Lokalizacja[:\s]*<[^>]*>([^<]+)</i,
            /class="[^"]*lokalizacja[^"]*"[^>]*>([^<]+)</i,
        ];

        for (const pattern of addressPatterns) {
            const match = html.match(pattern);
            if (match) {
                address = match[1].trim().replace(/\s+/g, ' ');
                break;
            }
        }

        // Try to get address from breadcrumbs or URL
        if (!address) {
            const urlMatch = url.match(/ogloszenia\.trojmiasto\.pl\/([^\/]+)/);
            if (urlMatch) {
                // Extract location hints from URL path
                const pathParts = urlMatch[1].split('-');
                const locationKeywords = ['gdansk', 'gdynia', 'sopot', 'wrzeszcz', 'oliwa', 'przymorze'];
                const foundLocations = pathParts.filter(p =>
                    locationKeywords.some(kw => p.toLowerCase().includes(kw))
                );
                if (foundLocations.length > 0) {
                    address = foundLocations.map(l => l.charAt(0).toUpperCase() + l.slice(1)).join(', ');
                }
            }
        }

        // Extract parameters from the listing details
        const paramSection = html.match(/<div[^>]*class="[^"]*parametry[^"]*"[^>]*>([\s\S]*?)<\/div>/i) ||
            html.match(/<ul[^>]*class="[^"]*params[^"]*"[^>]*>([\s\S]*?)<\/ul>/i) ||
            html.match(/<table[^>]*class="[^"]*details[^"]*"[^>]*>([\s\S]*?)<\/table>/i);

        const paramsHtml = paramSection ? paramSection[1] : html;

        // Extract area
        const areaPatterns = [
            /Powierzchnia[:\s]*<[^>]*>([^<]*\d[\d,\.]*\s*m)/i,
            /(\d[\d,\.]*)\s*m²/i,
            /(\d[\d,\.]*)\s*m2/i,
            /Pow\.[:\s]*(\d[\d,\.]*)/i,
        ];

        for (const pattern of areaPatterns) {
            const match = paramsHtml.match(pattern);
            if (match) {
                const parsed = parseArea(match[1]) || parseArea(match[0]);
                if (parsed) {
                    area = parsed;
                    break;
                }
            }
        }

        // Extract rooms
        const roomsPatterns = [
            /Pokoje[:\s]*<[^>]*>(\d+)/i,
            /(\d+)\s*pok/i,
            /Liczba pokoi[:\s]*(\d+)/i,
            /pokoi[:\s]*(\d+)/i,
        ];

        for (const pattern of roomsPatterns) {
            const match = paramsHtml.match(pattern);
            if (match) {
                rooms = parseInt(match[1]);
                if (rooms && rooms > 0 && rooms < 20) break;
            }
        }

        // Extract floor
        const floorPatterns = [
            /Piętro[:\s]*<[^>]*>([^<]+)/i,
            /Piętro[:\s]*(\d+|parter)/i,
            /Kondygnacja[:\s]*(\d+|parter)/i,
        ];

        for (const pattern of floorPatterns) {
            const match = paramsHtml.match(pattern);
            if (match) {
                floor = match[1].trim().toLowerCase();
                break;
            }
        }

        // Extract build year
        const yearPatterns = [
            /Rok budowy[:\s]*<[^>]*>(\d{4})/i,
            /Rok budowy[:\s]*(\d{4})/i,
            /(?:z|budynek z)\s*(\d{4})\s*r/i,
        ];

        for (const pattern of yearPatterns) {
            const match = paramsHtml.match(pattern);
            if (match) {
                const parsed = parseBuildYear(match[1]);
                if (parsed) {
                    buildYear = parsed;
                    break;
                }
            }
        }

        // Get coordinates
        const { latitude, longitude } = extractCoordinates(html);

        // Validate we have minimum required data
        if (!price) {
            console.error('Trojmiasto: Could not extract price');
            return null;
        }

        return {
            price,
            title,
            address,
            area,
            rooms,
            floor,
            buildYear,
            url,
            source: 'trojmiasto',
            latitude,
            longitude,
        };
    } catch (error) {
        console.error('Trojmiasto: Error parsing listing:', error);
        return null;
    }
}

/**
 * Trojmiasto.pl scraper plugin
 */
export const trojmiastoScraper: ScraperPlugin = {
    name: 'trojmiasto',
    displayName: 'Trojmiasto.pl',
    urlPatterns: [
        /ogloszenia\.trojmiasto\.pl/i,
        /trojmiasto\.pl\/.*nieruchomosci/i,
    ],
    parse: parseTrojmiastoListing,
};
