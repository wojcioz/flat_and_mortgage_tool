import { useState, useEffect } from 'react';
import type { SavedMortgage } from '../types';
import { MortgageList } from '../components/MortgageList';
import { getMortgages, deleteMortgage } from '../utils/storage';

export function SavedMortgagesPage() {
    const [mortgages, setMortgages] = useState<SavedMortgage[]>([]);

    useEffect(() => {
        setMortgages(getMortgages());
    }, []);

    const handleDelete = (id: string) => {
        deleteMortgage(id);
        setMortgages(getMortgages());
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Zapisane kredyty</h1>
                <p className="text-gray-600 mt-1">
                    {mortgages.length > 0
                        ? `Masz ${mortgages.length} zapisanych kalkulacji`
                        : 'Nie masz jeszcze żadnych zapisanych kalkulacji'}
                </p>
            </div>

            <MortgageList mortgages={mortgages} onDelete={handleDelete} />
        </div>
    );
}
