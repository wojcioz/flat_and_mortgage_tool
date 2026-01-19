import type { SavedMortgage } from '../types';

const STORAGE_KEY = 'mortgage_calculator_data';

/**
 * Get all saved mortgages from localStorage
 */
export function getMortgages(): SavedMortgage[] {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];
        return JSON.parse(data);
    } catch {
        console.error('Error reading from localStorage');
        return [];
    }
}

/**
 * Get a single mortgage by ID
 */
export function getMortgageById(id: string): SavedMortgage | null {
    const mortgages = getMortgages();
    return mortgages.find(m => m.id === id) || null;
}

/**
 * Save a new mortgage
 */
export function saveMortgage(mortgage: SavedMortgage): void {
    try {
        const mortgages = getMortgages();
        mortgages.unshift(mortgage); // Add to beginning
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mortgages));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        throw new Error('Nie udało się zapisać kalkulacji');
    }
}

/**
 * Delete a mortgage by ID
 */
export function deleteMortgage(id: string): void {
    try {
        const mortgages = getMortgages();
        const filtered = mortgages.filter(m => m.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
        console.error('Error deleting from localStorage:', error);
        throw new Error('Nie udało się usunąć kalkulacji');
    }
}

/**
 * Update an existing mortgage
 */
export function updateMortgage(id: string, mortgage: SavedMortgage): void {
    try {
        const mortgages = getMortgages();
        const index = mortgages.findIndex(m => m.id === id);
        if (index !== -1) {
            mortgages[index] = mortgage;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mortgages));
        }
    } catch (error) {
        console.error('Error updating localStorage:', error);
        throw new Error('Nie udało się zaktualizować kalkulacji');
    }
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
    return crypto.randomUUID();
}
