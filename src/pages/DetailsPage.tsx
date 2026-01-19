import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import type { SavedMortgage } from '../types';
import { LABELS } from '../constants';
import { MortgageDetails } from '../components/MortgageDetails';
import { Charts } from '../components/Charts';
import { PaymentTable } from '../components/PaymentTable';
import { getMortgageById, deleteMortgage } from '../utils/storage';

export function DetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [mortgage, setMortgage] = useState<SavedMortgage | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            const found = getMortgageById(id);
            setMortgage(found);
        }
        setLoading(false);
    }, [id]);

    const handleDelete = () => {
        if (!mortgage) return;
        if (window.confirm(`${LABELS.confirmDelete}\n\n"${mortgage.input.name}"`)) {
            deleteMortgage(mortgage.id);
            navigate('/saved');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!mortgage) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                        className="w-8 h-8 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Kalkulacja nie została znaleziona
                </h3>
                <p className="text-gray-500 mb-6">
                    Ta kalkulacja mogła zostać usunięta lub nie istnieje
                </p>
                <Link
                    to="/saved"
                    className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                    {LABELS.back} do listy
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <Link
                        to="/saved"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-2"
                    >
                        <svg
                            className="w-4 h-4 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                        {LABELS.back}
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">{mortgage.input.name}</h1>
                    <p className="text-gray-500 mt-1">
                        Utworzono: {new Date(mortgage.createdAt).toLocaleDateString('pl-PL', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                        })}
                    </p>
                </div>
                <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors font-medium"
                >
                    {LABELS.delete}
                </button>
            </div>

            {/* Details */}
            <MortgageDetails input={mortgage.input} calculation={mortgage.calculation} />

            {/* Charts */}
            <Charts calculation={mortgage.calculation} />

            {/* Payment Schedule */}
            <PaymentTable schedule={mortgage.calculation.schedule} />
        </div>
    );
}
