import { Link } from 'react-router-dom';
import type { SavedMortgage } from '../types';
import { LABELS } from '../constants';
import { formatCurrency, formatFullDate } from '../utils/formatters';

interface MortgageListProps {
    mortgages: SavedMortgage[];
    onDelete: (id: string) => void;
}

export function MortgageList({ mortgages, onDelete }: MortgageListProps) {
    const handleDelete = (id: string, name: string) => {
        if (window.confirm(`${LABELS.confirmDelete}\n\n"${name}"`)) {
            onDelete(id);
        }
    };

    if (mortgages.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                        className="w-8 h-8 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {LABELS.noSavedMortgages}
                </h3>
                <p className="text-gray-500 mb-6">{LABELS.createFirst}</p>
                <Link
                    to="/"
                    className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                    {LABELS.newCalculation}
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {mortgages.map((mortgage) => (
                <div
                    key={mortgage.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Main info */}
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {mortgage.input.name}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Utworzono: {formatFullDate(new Date(mortgage.createdAt))}
                            </p>
                        </div>

                        {/* Key metrics */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-8">
                            <div>
                                <p className="text-xs text-gray-500">{LABELS.propertyPrice}</p>
                                <p className="font-medium text-gray-900">
                                    {formatCurrency(mortgage.input.propertyPrice)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">{LABELS.loanAmount}</p>
                                <p className="font-medium text-gray-900">
                                    {formatCurrency(mortgage.calculation.loanAmount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">{LABELS.firstInstallment}</p>
                                <p className="font-medium text-primary-600">
                                    {formatCurrency(mortgage.calculation.firstInstallment)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">{LABELS.totalCreditCost}</p>
                                <p className="font-medium text-red-600">
                                    {formatCurrency(mortgage.calculation.totalCreditCost)}
                                </p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 lg:ml-4">
                            <Link
                                to={`/details/${mortgage.id}`}
                                className="flex-1 lg:flex-none px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors text-center font-medium"
                            >
                                {LABELS.view}
                            </Link>
                            <button
                                onClick={() => handleDelete(mortgage.id, mortgage.input.name)}
                                className="flex-1 lg:flex-none px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors font-medium"
                            >
                                {LABELS.delete}
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
