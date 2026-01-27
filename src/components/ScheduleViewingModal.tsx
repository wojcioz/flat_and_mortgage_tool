import { useState, useEffect } from 'react';
import type { SavedListing, ViewingDetails } from '../types/listings';

interface ScheduleViewingModalProps {
    listing: SavedListing;
    isOpen: boolean;
    onClose: () => void;
    onSave: (id: string, details: ViewingDetails) => void;
}

export function ScheduleViewingModal({ listing, isOpen, onClose, onSave }: ScheduleViewingModalProps) {
    const [dateTime, setDateTime] = useState('');
    const [agentName, setAgentName] = useState('');
    const [agentPhone, setAgentPhone] = useState('');

    // Initialize form with existing data
    useEffect(() => {
        if (listing.viewingDetails) {
            // Convert ISO string to datetime-local format
            const dt = new Date(listing.viewingDetails.dateTime);
            const localDateTime = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16);
            setDateTime(localDateTime);
            setAgentName(listing.viewingDetails.agentName || '');
            setAgentPhone(listing.viewingDetails.agentPhone || '');
        } else {
            // Default to tomorrow at 12:00
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(12, 0, 0, 0);
            const localDateTime = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16);
            setDateTime(localDateTime);
            setAgentName('');
            setAgentPhone('');
        }
    }, [listing, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!dateTime) return;

        onSave(listing.id, {
            dateTime: new Date(dateTime).toISOString(),
            agentName: agentName.trim() || undefined,
            agentPhone: agentPhone.trim() || undefined,
        });
        onClose();
    };

    const formatListingTitle = () => {
        const parts = [];
        if (listing.data.title) parts.push(listing.data.title);
        else if (listing.data.address) parts.push(listing.data.address);
        else parts.push('Mieszkanie');
        return parts.join(' - ');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                📅 Umów oglądanie
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate max-w-xs">
                                {formatListingTitle()}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Date & Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Data i godzina <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            value={dateTime}
                            onChange={(e) => setDateTime(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                                       focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    {/* Agent Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Imię agenta <span className="text-gray-400">(opcjonalne)</span>
                        </label>
                        <input
                            type="text"
                            value={agentName}
                            onChange={(e) => setAgentName(e.target.value)}
                            placeholder="np. Anna Kowalska"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                                       placeholder-gray-400 dark:placeholder-gray-500
                                       focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    {/* Agent Phone */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Telefon agenta <span className="text-gray-400">(opcjonalne)</span>
                        </label>
                        <input
                            type="tel"
                            value={agentPhone}
                            onChange={(e) => setAgentPhone(e.target.value)}
                            placeholder="np. 500 123 456"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                                       placeholder-gray-400 dark:placeholder-gray-500
                                       focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 
                                       bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600
                                       transition-colors"
                        >
                            Anuluj
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2 text-sm font-medium text-white 
                                       bg-primary-600 rounded-lg hover:bg-primary-700
                                       transition-colors"
                        >
                            Zapisz
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
