import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListingCard } from '../components/ListingCard';
import { ListingsMap } from '../components/ListingsMap';
import { AddListingForm } from '../components/AddListingForm';
import { ListingNotesModal } from '../components/ListingNotesModal';
import { ScheduleViewingModal } from '../components/ScheduleViewingModal';
import type { SavedListing, ListingStatus, ViewingDetails } from '../types/listings';
import type { ScrapedListingData } from '../scrapers/types';
import { LISTING_STATUS_LABELS } from '../types/listings';
import {
    getListings,
    addListing,
    updateListing,
    deleteListing,
    migrateFromLocalStorage,
} from '../utils/listingsStorage';

type ViewMode = 'list' | 'map';

export function ListingsPage() {
    const navigate = useNavigate();
    const [listings, setListings] = useState<SavedListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingNotes, setEditingNotes] = useState<SavedListing | null>(null);
    const [schedulingViewing, setSchedulingViewing] = useState<SavedListing | null>(null);
    const [filterStatus, setFilterStatus] = useState<ListingStatus | 'all'>('all');
    const [sortBy, setSortBy] = useState<'date' | 'price'>('date');
    const [viewMode, setViewMode] = useState<ViewMode>('list');

    // Load listings from API
    const loadListings = useCallback(async () => {
        const data = await getListings();
        setListings(data);
        setLoading(false);
    }, []);

    // Load listings on mount, migrate from localStorage if needed
    useEffect(() => {
        const initializeListings = async () => {
            // First, try to migrate any old localStorage data
            const migrated = await migrateFromLocalStorage();
            if (migrated > 0) {
                console.log(`Migrated ${migrated} listings from localStorage`);
            }
            // Then load listings from API
            await loadListings();
        };
        initializeListings();
    }, [loadListings]);

    const handleAddListing = async (data: ScrapedListingData, notes: string, negotiationPercent?: number) => {
        await addListing(data, notes, negotiationPercent);
        await loadListings();
        setShowAddForm(false);
    };

    const handleStatusChange = async (id: string, status: ListingStatus) => {
        await updateListing(id, { status });
        await loadListings();
    };

    const handleNegotiationChange = async (id: string, percent: number | undefined) => {
        await updateListing(id, { negotiationPercent: percent });
        await loadListings();
    };

    const handleRatingChange = async (id: string, field: 'ratingLocation' | 'ratingLayout' | 'ratingVibe', value: number | undefined) => {
        await updateListing(id, { [field]: value });
        await loadListings();
    };

    const handleInvestmentCostChange = async (id: string, cost: number | undefined) => {
        await updateListing(id, { investmentCost: cost });
        await loadListings();
    };

    const handleLocationChange = async (id: string, coords: { latitude: number; longitude: number } | undefined) => {
        await updateListing(id, { locationOverride: coords });
        await loadListings();
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Czy na pewno chcesz usunąć to mieszkanie z listy?')) {
            await deleteListing(id);
            await loadListings();
        }
    };

    const handleSaveNotes = async (id: string, notes: string) => {
        await updateListing(id, { notes });
        await loadListings();
        setEditingNotes(null);
    };

    const handleScheduleViewing = async (id: string, details: ViewingDetails) => {
        await updateListing(id, { viewingDetails: details, status: 'scheduled' });
        await loadListings();
        setSchedulingViewing(null);
    };

    const handleCalculate = (listing: SavedListing) => {
        // Navigate to calculator with pre-filled price
        navigate('/', { state: { propertyPrice: listing.data.price, listingId: listing.id } });
    };

    // Filter and sort listings
    const filteredListings = listings
        .filter(l => filterStatus === 'all' || l.status === filterStatus)
        .sort((a, b) => {
            if (sortBy === 'price') {
                return b.data.price - a.data.price;
            }
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

    const statusCounts = listings.reduce((acc, l) => {
        acc[l.status] = (acc[l.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // Loading state
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-500 dark:text-gray-400">Ładowanie mieszkań...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Lista mieszkań</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {listings.length} {listings.length === 1 ? 'mieszkanie' : listings.length < 5 ? 'mieszkania' : 'mieszkań'} na liście
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {/* View toggle */}
                    <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${viewMode === 'list'
                                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                            </svg>
                            Lista
                        </button>
                        <button
                            onClick={() => setViewMode('map')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${viewMode === 'map'
                                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                            </svg>
                            Mapa
                        </button>
                    </div>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Dodaj mieszkanie
                    </button>
                </div>
            </div>

            {/* Add form */}
            {showAddForm && (
                <AddListingForm
                    onAdd={handleAddListing}
                    onCancel={() => setShowAddForm(false)}
                />
            )}

            {/* Filters */}
            {listings.length > 0 && viewMode === 'list' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        {/* Status filter */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Filtruj po statusie
                            </label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as ListingStatus | 'all')}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="all">Wszystkie ({listings.length})</option>
                                {Object.entries(LISTING_STATUS_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label} ({statusCounts[value] || 0})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Sort */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Sortuj
                            </label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as 'date' | 'price')}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="date">Data dodania (najnowsze)</option>
                                <option value="price">Cena (najwyższa)</option>
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* Map View */}
            {viewMode === 'map' && listings.length > 0 && (
                <ListingsMap
                    listings={filteredListings}
                    onListingClick={(listing) => {
                        // Could open details or scroll to listing
                        console.log('Clicked listing:', listing.id);
                    }}
                />
            )}

            {/* List View - Listings grid */}
            {viewMode === 'list' && filteredListings.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredListings.map(listing => (
                        <ListingCard
                            key={listing.id}
                            listing={listing}
                            onStatusChange={handleStatusChange}
                            onNegotiationChange={handleNegotiationChange}
                            onRatingChange={handleRatingChange}
                            onInvestmentCostChange={handleInvestmentCostChange}
                            onLocationChange={handleLocationChange}
                            onDelete={handleDelete}
                            onCalculate={handleCalculate}
                            onEditNotes={setEditingNotes}
                            onScheduleViewing={setSchedulingViewing}
                        />
                    ))}
                </div>
            )}

            {/* No filtered results (but has listings) */}
            {viewMode === 'list' && filteredListings.length === 0 && listings.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                    <p className="text-gray-500 dark:text-gray-400">
                        Brak mieszkań o wybranym statusie
                    </p>
                </div>
            )}

            {/* Empty state - no listings at all */}
            {listings.length === 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                    <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Brak zapisanych mieszkań
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">
                        Dodaj pierwsze mieszkanie, wklejając link do ogłoszenia
                    </p>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Dodaj mieszkanie
                    </button>
                </div>
            )}

            {/* Notes modal */}
            {editingNotes && (
                <ListingNotesModal
                    listing={editingNotes}
                    onSave={handleSaveNotes}
                    onClose={() => setEditingNotes(null)}
                />
            )}

            {/* Schedule viewing modal */}
            {schedulingViewing && (
                <ScheduleViewingModal
                    listing={schedulingViewing}
                    isOpen={true}
                    onSave={handleScheduleViewing}
                    onClose={() => setSchedulingViewing(null)}
                />
            )}
        </div>
    );
}
