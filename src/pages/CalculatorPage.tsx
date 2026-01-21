import { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { MortgageInput, MortgageCalculation, SavedMortgage } from '../types';
import { LABELS, DEFAULT_INPUT } from '../constants';
import { MortgageForm } from '../components/MortgageForm';
import { MortgageDetails } from '../components/MortgageDetails';
import { PaymentTable } from '../components/PaymentTable';
import { Charts } from '../components/Charts';
import { ListingScraper } from '../components/ListingScraper';
import { saveMortgage, generateId } from '../utils/storage';
import { linkListingToMortgage } from '../utils/listingsStorage';
import type { ScrapedListingData } from '../scrapers';

interface LocationState {
    propertyPrice?: number;
    listingId?: string;
}

export function CalculatorPage() {
    const location = useLocation();
    const locationState = location.state as LocationState | null;

    const [result, setResult] = useState<{
        input: MortgageInput;
        calculation: MortgageCalculation;
    } | null>(null);
    const [saved, setSaved] = useState(false);
    const [formKey, setFormKey] = useState(0);
    const [prefillInput, setPrefillInput] = useState<MortgageInput | undefined>(undefined);
    const [pendingListingId, setPendingListingId] = useState<string | null>(null);

    // Handle navigation from listings page
    useEffect(() => {
        if (locationState?.propertyPrice) {
            const newInput: MortgageInput = {
                ...DEFAULT_INPUT,
                propertyPrice: locationState.propertyPrice,
                ownContribution: Math.round(locationState.propertyPrice * 0.2),
            };
            setPrefillInput(newInput);
            setFormKey(prev => prev + 1);

            if (locationState.listingId) {
                setPendingListingId(locationState.listingId);
            }

            // Clear the navigation state
            window.history.replaceState({}, document.title);
        }
    }, [locationState]);

    const handleCalculate = (input: MortgageInput, calculation: MortgageCalculation) => {
        setResult({ input, calculation });
        setSaved(false);
        // Scroll to results
        setTimeout(() => {
            document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSave = () => {
        if (!result) return;

        const mortgageId = generateId();
        const mortgage: SavedMortgage = {
            id: mortgageId,
            input: result.input,
            calculation: result.calculation,
            createdAt: new Date().toISOString(),
        };

        saveMortgage(mortgage);

        // Link to listing if there's a pending one
        if (pendingListingId) {
            linkListingToMortgage(pendingListingId, mortgageId);
            setPendingListingId(null);
        }

        setSaved(true);
    };

    const handleScrapedData = useCallback((data: ScrapedListingData) => {
        // Create a new input with the scraped price
        const newInput: MortgageInput = {
            ...(result?.input || DEFAULT_INPUT),
            propertyPrice: data.price,
            // Recalculate loan amount based on new price and current own contribution
            // Keep existing own contribution if it's less than the new price, otherwise reset to 20%
        };

        // If own contribution is more than the new price, reset it to 20%
        if (newInput.ownContribution >= data.price) {
            newInput.ownContribution = Math.round(data.price * 0.2);
        }

        setPrefillInput(newInput);
        setFormKey(prev => prev + 1); // Force form re-render with new initial values

        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [result?.input]);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kalkulator Kredytu Hipotecznego</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Oblicz ratę kredytu, całkowity koszt i harmonogram spłat
                </p>
            </div>

            {/* Listing Scraper */}
            <ListingScraper onDataLoaded={handleScrapedData} />

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Form */}
                <div>
                    <MortgageForm
                        key={formKey}
                        onCalculate={handleCalculate}
                        initialInput={prefillInput || result?.input}
                    />
                </div>

                {/* Results */}
                <div id="results">
                    {result ? (
                        <div className="space-y-6">
                            {/* Save button */}
                            <div className="flex justify-end">
                                <button
                                    onClick={handleSave}
                                    disabled={saved}
                                    className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${saved
                                        ? 'bg-green-100 text-green-700 cursor-default'
                                        : 'bg-green-600 hover:bg-green-700 text-white'
                                        }`}
                                >
                                    {saved ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path
                                                    fillRule="evenodd"
                                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                            {LABELS.mortgageSaved}
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                                                />
                                            </svg>
                                            {LABELS.save}
                                        </span>
                                    )}
                                </button>
                            </div>

                            <MortgageDetails input={result.input} calculation={result.calculation} />
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center h-full flex flex-col items-center justify-center">
                            <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-4">
                                <svg
                                    className="w-10 h-10 text-primary-500"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                Wypełnij formularz
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400">
                                Wprowadź dane kredytu i kliknij "Oblicz" aby zobaczyć wyniki
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Charts and Schedule - Full width below */}
            {result && (
                <div className="space-y-6">
                    <Charts calculation={result.calculation} />
                    <PaymentTable schedule={result.calculation.schedule} />
                </div>
            )}
        </div>
    );
}
