// ===== INPUT =====
export interface InsuranceConfig {
    enabled: boolean;
    ratePercent: number;
    durationMonths: number;
}

export interface LifeInsuranceConfig {
    enabled: boolean;
    monthlyCost: number;
}

export interface PropertyInsuranceConfig {
    enabled: boolean;
    annualCost: number;
}

// Overpayment types
export type OverpaymentStrategy = 'reduce_period' | 'reduce_installment';

export interface OverpaymentConfig {
    enabled: boolean;
    strategy: OverpaymentStrategy;
    monthlyOverpayment: number;
    oneTimeOverpayments: OneTimeOverpayment[];
}

export interface OneTimeOverpayment {
    month: number;
    amount: number;
}

export interface MortgageInput {
    name: string;

    // Property
    propertyPrice: number;
    ownContribution: number;

    // Loan
    loanPeriodYears: number;
    repaymentType: 'annuity' | 'linear';

    // Interest
    baseInterestRate: number;
    bankMargin: number;

    // Fees
    bankCommissionPercent: number;
    propertyValuationCost: number;
    notaryCost: number;
    courtFees: number;

    // Insurance
    lowDownPaymentInsurance: InsuranceConfig;
    bridgeInsurance: InsuranceConfig;
    lifeInsurance: LifeInsuranceConfig;
    propertyInsurance: PropertyInsuranceConfig;

    // Overpayments
    overpayment: OverpaymentConfig;
}

// ===== SCHEDULE =====
export interface MonthlyPayment {
    monthIndex: number;
    date: string;
    startingBalance: number;
    capitalPayment: number;
    interestPayment: number;
    insuranceCost: number;
    overpayment: number;
    totalInstallment: number;
    endingBalance: number;
}

// ===== CALCULATION RESULT =====
export interface MortgageCalculation {
    loanAmount: number;
    loanPeriodMonths: number;
    actualPeriodMonths: number; // With overpayments
    totalInterestRate: number;
    monthlyInterestRate: number;
    ltv: number;

    firstInstallment: number;
    lastInstallment: number;
    averageInstallment: number;

    totalCapitalPaid: number;
    totalInterestPaid: number;
    totalInsuranceCost: number;
    totalOverpayments: number;
    totalCommissions: number;
    totalAdditionalCosts: number;
    totalCreditCost: number;
    totalAmountToRepay: number;

    // Savings from overpayments (compared to no overpayments)
    interestSaved: number;
    monthsSaved: number;

    schedule: MonthlyPayment[];
}

// ===== STORAGE =====
export interface SavedMortgage {
    id: string;
    input: MortgageInput;
    calculation: MortgageCalculation;
    createdAt: string;
}

// ===== FORM STATE =====
export interface FormErrors {
    [key: string]: string;
}

export type RepaymentType = 'annuity' | 'linear';
