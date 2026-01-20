import type { SavedListing } from '../types/listings';
import type { ScrapedListingData } from '../scrapers/types';

// API base URL - use environment variable or default to same origin
const API_BASE = import.meta.env.VITE_API_URL || '/api/listings';

// Old localStorage key (for migration)
const OLD_STORAGE_KEY = 'mortgage_calculator_listings';

/**
 * Migrate data from localStorage to the API (one-time migration)
 */
export async function migrateFromLocalStorage(): Promise<number> {
    try {
        const oldData = localStorage.getItem(OLD_STORAGE_KEY);
        if (!oldData) {
            console.log('No localStorage data to migrate');
            return 0;
        }

        const oldListings: SavedListing[] = JSON.parse(oldData);
        if (!Array.isArray(oldListings) || oldListings.length === 0) {
            console.log('No listings found in localStorage');
            return 0;
        }

        console.log(`Found ${oldListings.length} listings in localStorage, migrating...`);

        let migrated = 0;
        for (const listing of oldListings) {
            try {
                // Post each listing to the API with all its data
                const response = await fetch(API_BASE, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        data: listing.data,
                        notes: listing.notes,
                        negotiationPercent: listing.negotiationPercent,
                    }),
                });

                if (response.ok) {
                    const created = await response.json();

                    // Now update with remaining fields
                    await fetch(`${API_BASE}/${created.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            status: listing.status,
                            ratingLocation: listing.ratingLocation,
                            ratingLayout: listing.ratingLayout,
                            ratingVibe: listing.ratingVibe,
                            investmentCost: listing.investmentCost,
                            locationOverride: listing.locationOverride,
                            linkedMortgageId: listing.linkedMortgageId,
                        }),
                    });

                    migrated++;
                }
            } catch (err) {
                console.error('Failed to migrate listing:', listing.id, err);
            }
        }

        // Clear old localStorage after successful migration
        if (migrated > 0) {
            localStorage.removeItem(OLD_STORAGE_KEY);
            console.log(`Migration complete! Migrated ${migrated} listings and cleared localStorage.`);
        }

        return migrated;
    } catch (error) {
        console.error('Migration error:', error);
        return 0;
    }
}

/**
 * Get all saved listings from the API
 */
export async function getListings(): Promise<SavedListing[]> {
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) {
            throw new Error('Failed to fetch listings');
        }
        return await response.json();
    } catch (error) {
        console.error('Error loading listings:', error);
        return [];
    }
}

/**
 * Add a new listing from scraped data
 */
export async function addListing(
    data: ScrapedListingData,
    notes: string = '',
    negotiationPercent?: number
): Promise<SavedListing | null> {
    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ data, notes, negotiationPercent }),
        });

        if (!response.ok) {
            throw new Error('Failed to add listing');
        }

        return await response.json();
    } catch (error) {
        console.error('Error adding listing:', error);
        return null;
    }
}

/**
 * Update an existing listing
 */
export async function updateListing(
    id: string,
    updates: Partial<Omit<SavedListing, 'id' | 'createdAt'>>
): Promise<SavedListing | null> {
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates),
        });

        if (!response.ok) {
            throw new Error('Failed to update listing');
        }

        return await response.json();
    } catch (error) {
        console.error('Error updating listing:', error);
        return null;
    }
}

/**
 * Delete a listing by ID
 */
export async function deleteListing(id: string): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error('Failed to delete listing');
        }

        return true;
    } catch (error) {
        console.error('Error deleting listing:', error);
        return false;
    }
}

/**
 * Get a single listing by ID
 */
export async function getListing(id: string): Promise<SavedListing | null> {
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        if (!response.ok) {
            if (response.status === 404) return null;
            throw new Error('Failed to fetch listing');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching listing:', error);
        return null;
    }
}

/**
 * Link a listing to a mortgage calculation
 */
export async function linkListingToMortgage(listingId: string, mortgageId: string): Promise<boolean> {
    const result = await updateListing(listingId, { linkedMortgageId: mortgageId });
    return result !== null;
}
