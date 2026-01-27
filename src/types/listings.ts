import type { ScrapedListingData } from '../scrapers/types';

/**
 * Status of a saved listing
 */
export type ListingStatus = 'new' | 'interested' | 'scheduled' | 'visited' | 'offer_made' | 'rejected' | 'archived';

/**
 * Details for a scheduled viewing
 */
export interface ViewingDetails {
    dateTime: string; // ISO datetime string
    agentName?: string;
    agentPhone?: string;
}

/**
 * A saved property listing with user notes
 */
export interface SavedListing {
    id: string;
    // Scraped data from the listing
    data: ScrapedListingData;
    // User-provided data
    notes: string;
    status: ListingStatus;
    // Negotiation estimate (0-15%)
    negotiationPercent?: number;
    // Ratings (1-10 scale)
    ratingLocation?: number;      // Lokalizacja
    ratingLayout?: number;        // Układ
    ratingVibe?: number;          // Vibe
    // Estimated investment cost before moving in
    investmentCost?: number;
    // Custom location override (user can adjust scraped coordinates)
    locationOverride?: {
        latitude: number;
        longitude: number;
    };
    // Viewing appointment details (for scheduled status)
    viewingDetails?: ViewingDetails;
    // Timestamps
    createdAt: string;
    updatedAt: string;
    // Optional: link to a saved mortgage calculation
    linkedMortgageId?: string;
}

/**
 * Rating labels in Polish
 */
export const RATING_LABELS = {
    ratingLocation: 'Lokalizacja',
    ratingLayout: 'Układ',
    ratingVibe: 'Vibe',
} as const;

/**
 * Price threshold for color coding (PLN per m²)
 */
export const PRICE_PER_M2_THRESHOLD = 12300;

/**
 * Labels for listing statuses in Polish
 */
export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
    new: 'Nowe',
    interested: 'Zainteresowany',
    scheduled: 'Umówione',
    visited: 'Odwiedzone',
    offer_made: 'Oferta złożona',
    rejected: 'Odrzucone',
    archived: 'Archiwum',
};

/**
 * Colors for listing status badges
 */
export const LISTING_STATUS_COLORS: Record<ListingStatus, string> = {
    new: 'bg-blue-100 text-blue-800',
    interested: 'bg-green-100 text-green-800',
    scheduled: 'bg-orange-100 text-orange-800',
    visited: 'bg-purple-100 text-purple-800',
    offer_made: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800',
    archived: 'bg-gray-100 text-gray-800',
};
