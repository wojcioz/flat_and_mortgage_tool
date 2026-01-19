import type { MortgageInput, FormErrors } from '../types';
import { CONSTRAINTS, ERRORS } from '../constants';

export interface ValidationResult {
    valid: boolean;
    errors: FormErrors;
}

/**
 * Validate mortgage input data
 */
export function validateMortgageInput(input: Partial<MortgageInput>): ValidationResult {
    const errors: FormErrors = {};

    // Name validation
    if (!input.name || input.name.trim() === '') {
        errors.name = ERRORS.nameRequired;
    } else if (input.name.length > CONSTRAINTS.maxNameLength) {
        errors.name = ERRORS.nameMaxLength;
    }

    // Property price validation
    if (!input.propertyPrice || input.propertyPrice <= 0) {
        errors.propertyPrice = ERRORS.propertyPriceMin;
    }

    // Own contribution validation (min 10% of property price)
    if (input.propertyPrice && input.ownContribution !== undefined) {
        const minContribution = input.propertyPrice * (CONSTRAINTS.minOwnContributionPercent / 100);
        if (input.ownContribution < minContribution) {
            errors.ownContribution = ERRORS.ownContributionMin;
        }
    }

    // Loan period validation
    if (input.loanPeriodYears !== undefined) {
        if (input.loanPeriodYears < CONSTRAINTS.minLoanPeriodYears ||
            input.loanPeriodYears > CONSTRAINTS.maxLoanPeriodYears) {
            errors.loanPeriodYears = ERRORS.loanPeriodRange;
        }
    }

    // Interest rate validation
    if (input.baseInterestRate !== undefined && input.baseInterestRate < 0) {
        errors.baseInterestRate = ERRORS.baseRateMin;
    }

    if (input.bankMargin !== undefined && input.bankMargin < 0) {
        errors.bankMargin = ERRORS.marginMin;
    }

    // Total interest rate must be > 0
    const totalRate = (input.baseInterestRate || 0) + (input.bankMargin || 0);
    if (totalRate <= 0) {
        errors.totalInterestRate = ERRORS.interestRateMin;
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
    };
}

/**
 * Calculate LTV (Loan-to-Value) ratio
 */
export function calculateLTV(propertyPrice: number, ownContribution: number): number {
    if (propertyPrice <= 0) return 0;
    const loanAmount = propertyPrice - ownContribution;
    return (loanAmount / propertyPrice) * 100;
}

/**
 * Check if low down payment insurance should be suggested
 */
export function shouldSuggestLowDownPaymentInsurance(ltv: number): boolean {
    return ltv > 80;
}
