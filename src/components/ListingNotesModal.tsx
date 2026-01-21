import { useState } from 'react';
import type { SavedListing } from '../types/listings';

interface ListingNotesModalProps {
    listing: SavedListing;
    onSave: (id: string, notes: string) => void;
    onClose: () => void;
}

export function ListingNotesModal({ listing, onSave, onClose }: ListingNotesModalProps) {
    const [notes, setNotes] = useState(listing.notes);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(listing.id, notes);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-hidden">
                <div className="p-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Edytuj notatki
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 truncate">
                        {listing.data.title || listing.data.address || 'Mieszkanie'}
                    </p>

                    <form onSubmit={handleSubmit}>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Dodaj swoje uwagi o tym mieszkaniu..."
                            rows={6}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none mb-4"
                            autoFocus
                        />

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                Anuluj
                            </button>
                            <button
                                type="submit"
                                className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                            >
                                Zapisz notatki
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
