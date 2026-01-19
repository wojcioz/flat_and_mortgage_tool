import type { ScraperPlugin, ScrapedListingData } from './types';

/**
 * Parse data from __NEXT_DATA__ script tag
 */
function parseNextData(html: string, url: string): ScrapedListingData | null {
    try {
        const nextDataMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);

        if (!nextDataMatch) {
            console.log('Otodom: No __NEXT_DATA__ found');
            return null;
        }

        const nextData = JSON.parse(nextDataMatch[1]);
        const ad = nextData?.props?.pageProps?.ad;

        if (!ad) {
            console.log('Otodom: No ad data in __NEXT_DATA__');
            return null;
        }

        // Extract price from characteristics or target
        let price = ad.target?.Price;
        if (!price) {
            const priceChar = ad.characteristics?.find((c: any) => c.key === 'price');
            price = priceChar?.value;
        }

        if (!price) {
            console.error('Otodom: No price found in listing');
            return null;
        }

        // Extract other data
        const target = ad.target || {};
        const characteristics = ad.characteristics || [];

        const getCharacteristic = (key: string): string | undefined => {
            const char = characteristics.find((c: any) => c.key === key);
            return char?.value;
        };

        // Parse area
        const areaStr = target.Area || getCharacteristic('m');
        const area = areaStr ? parseFloat(String(areaStr).replace(',', '.')) : undefined;

        // Parse rooms
        const roomsStr = target.Rooms_num?.[0] || getCharacteristic('rooms_num');
        const rooms = roomsStr ? parseInt(String(roomsStr).trim()) : undefined;

        // Parse build year
        const buildYear = target.Build_year ? parseInt(target.Build_year) : undefined;

        // Build address from location
        const location = ad.location?.address;
        const addressParts = [];
        if (location?.city?.name) addressParts.push(location.city.name);
        if (location?.district?.name) addressParts.push(location.district.name);
        if (location?.province?.name) addressParts.push(location.province.name);
        const addressStr = addressParts.length > 0 ? addressParts.join(', ') : undefined;

        // Extract coordinates
        const coordinates = ad.location?.coordinates;
        const latitude = coordinates?.latitude ? parseFloat(coordinates.latitude) : undefined;
        const longitude = coordinates?.longitude ? parseFloat(coordinates.longitude) : undefined;

        return {
            price: Number(price),
            address: addressStr,
            area,
            rooms,
            floor: getCharacteristic('floor_no'),
            buildYear,
            title: ad.title,
            url,
            source: 'otodom',
            latitude,
            longitude,
        };
    } catch (error) {
        console.error('Otodom: Error parsing __NEXT_DATA__:', error);
        return null;
    }
}

/**
 * Parse data from JSON-LD script tag
 */
function parseJsonLd(html: string, url: string): ScrapedListingData | null {
    try {
        // Find JSON-LD script tag
        const jsonLdMatch = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);

        if (!jsonLdMatch) {
            console.error('Otodom: No JSON-LD found in page');
            return null;
        }

        const jsonLdText = jsonLdMatch[1].trim();
        const jsonLd = JSON.parse(jsonLdText);

        // Navigate to the Product/Apartment data in @graph
        let productData = null;

        if (jsonLd['@graph']) {
            productData = jsonLd['@graph'].find((item: any) =>
                item['@type']?.includes('Product') ||
                item['@type']?.includes('Apartment') ||
                (Array.isArray(item['@type']) && (item['@type'].includes('Product') || item['@type'].includes('Apartment')))
            );
        } else if (jsonLd['@type'] === 'Product' || jsonLd['@type'] === 'Apartment') {
            productData = jsonLd;
        }

        if (!productData) {
            console.error('Otodom: No Product/Apartment data found in JSON-LD');
            return null;
        }

        // Extract price from offers
        const price = productData.offers?.price;
        if (!price) {
            console.error('Otodom: No price found in listing');
            return null;
        }

        // Extract additional properties
        const additionalProps = productData.additionalProperty || [];
        const getProperty = (name: string): string | undefined => {
            const prop = additionalProps.find((p: any) => p.name === name);
            return prop?.value;
        };

        // Parse area (e.g., "70.16 m²" -> 70.16)
        const areaStr = getProperty('Powierzchnia');
        const area = areaStr ? parseFloat(areaStr.replace(',', '.').replace(/[^\d.]/g, '')) : undefined;

        // Parse rooms (e.g., "3 " -> 3)
        const roomsStr = productData.numberOfRooms || getProperty('Liczba pokoi');
        const rooms = roomsStr ? parseInt(String(roomsStr).trim()) : undefined;

        // Parse floor (e.g., "2/2")
        const floor = getProperty('Piętro');

        // Parse build year
        const buildYearStr = getProperty('Rok budowy');
        const buildYear = buildYearStr ? parseInt(buildYearStr) : undefined;

        // Build address from structured data
        const address = productData.address;
        const addressStr = address
            ? [address.addressLocality, address.addressRegion].filter(Boolean).join(', ')
            : undefined;

        return {
            price: Number(price),
            address: addressStr,
            area,
            rooms,
            floor,
            buildYear,
            title: productData.name,
            url,
            source: 'otodom',
        };
    } catch (error) {
        console.error('Otodom: Error parsing JSON-LD:', error);
        return null;
    }
}

/**
 * Otodom.pl scraper plugin
 * Extracts property data from JSON-LD or __NEXT_DATA__ in the page
 */
export const otodomScraper: ScraperPlugin = {
    name: 'otodom',
    displayName: 'Otodom.pl',
    urlPatterns: [
        /^https?:\/\/(www\.)?otodom\.pl\/pl\/oferta\//,
    ],

    parse(html: string, url: string): ScrapedListingData | null {
        // Try __NEXT_DATA__ first (more reliable for Next.js pages)
        const nextDataResult = parseNextData(html, url);
        if (nextDataResult) {
            return nextDataResult;
        }

        // Fallback to JSON-LD
        return parseJsonLd(html, url);
    }
};
