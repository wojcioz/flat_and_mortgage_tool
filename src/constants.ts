import type { MortgageInput } from './types';

// Polish labels for form fields
export const LABELS = {
    // Property section
    propertyPrice: 'Cena nieruchomości',
    ownContribution: 'Wkład własny',
    loanAmount: 'Kwota kredytu',
    ltv: 'Wskaźnik LTV',

    // Loan section
    loanPeriodYears: 'Okres kredytowania (lata)',
    loanPeriodMonths: 'Okres kredytowania (miesiące)',
    repaymentType: 'Rodzaj rat',
    annuity: 'Raty równe (annuitetowe)',
    linear: 'Raty malejące (kapitałowe)',

    // Interest section
    baseInterestRate: 'Stopa bazowa (WIBOR/WIRON)',
    bankMargin: 'Marża banku',
    totalInterestRate: 'Całkowite oprocentowanie',

    // Fees section
    bankCommissionPercent: 'Prowizja banku (%)',
    bankCommissionAmount: 'Prowizja banku (PLN)',
    propertyValuationCost: 'Koszt wyceny nieruchomości',
    notaryCost: 'Koszty notarialne',
    courtFees: 'Opłaty sądowe',

    // Insurance section
    lowDownPaymentInsurance: 'Ubezpieczenie niskiego wkładu',
    bridgeInsurance: 'Ubezpieczenie pomostowe',
    lifeInsurance: 'Ubezpieczenie na życie',
    propertyInsurance: 'Ubezpieczenie nieruchomości',
    enabled: 'Włączone',
    ratePercent: 'Stawka (%)',
    durationMonths: 'Czas trwania (miesiące)',
    monthlyCost: 'Koszt miesięczny',
    annualCost: 'Koszt roczny',

    // Results
    firstInstallment: 'Pierwsza rata',
    lastInstallment: 'Ostatnia rata',
    averageInstallment: 'Średnia rata',
    totalCapitalPaid: 'Suma kapitału',
    totalInterestPaid: 'Suma odsetek',
    totalInsuranceCost: 'Koszty ubezpieczeń',
    totalCommissions: 'Prowizje',
    totalCreditCost: 'Całkowity koszt kredytu',
    totalAmountToRepay: 'Całkowita kwota do spłaty',

    // Schedule table
    monthIndex: 'Miesiąc',
    date: 'Data',
    startingBalance: 'Saldo początkowe',
    capitalPayment: 'Część kapitałowa',
    interestPayment: 'Część odsetkowa',
    insuranceCost: 'Ubezpieczenia',
    totalInstallment: 'Rata całkowita',
    endingBalance: 'Saldo końcowe',

    // Actions
    calculate: 'Oblicz',
    save: 'Zapisz',
    delete: 'Usuń',
    view: 'Zobacz szczegóły',
    back: 'Powrót',
    newCalculation: 'Nowa kalkulacja',
    savedMortgages: 'Zapisane kredyty',

    // Navigation
    home: 'Strona główna',
    calculator: 'Kalkulator',

    // Messages
    noSavedMortgages: 'Brak zapisanych kalkulacji',
    createFirst: 'Utwórz pierwszą kalkulację kredytu',
    mortgageSaved: 'Kalkulacja została zapisana',
    mortgageDeleted: 'Kalkulacja została usunięta',
    confirmDelete: 'Czy na pewno chcesz usunąć tę kalkulację?',

    // Mortgage name
    mortgageName: 'Nazwa kalkulacji',

    // Chart labels
    chartCapital: 'Kapitał',
    chartInterest: 'Odsetki',
    chartInsurance: 'Ubezpieczenia',
    chartFees: 'Prowizje i opłaty',
    chartRemainingBalance: 'Saldo pozostałe',
    chartPaymentBreakdown: 'Struktura kosztów kredytu',
    chartBalanceOverTime: 'Saldo kredytu w czasie',

    // Overpayment labels
    overpayment: 'Nadpłaty',
    overpaymentEnabled: 'Włącz nadpłaty',
    overpaymentStrategy: 'Strategia nadpłat',
    reducePeriod: 'Skrócenie okresu kredytowania',
    reduceInstallment: 'Zmniejszenie raty',
    monthlyOverpayment: 'Miesięczna nadpłata',
    oneTimeOverpayment: 'Nadpłata jednorazowa',
    oneTimeOverpayments: 'Nadpłaty jednorazowe',
    addOverpayment: 'Dodaj nadpłatę',
    removeOverpayment: 'Usuń',
    overpaymentMonth: 'Miesiąc',
    overpaymentAmount: 'Kwota',
    totalOverpayments: 'Suma nadpłat',
    interestSaved: 'Zaoszczędzone odsetki',
    monthsSaved: 'Skrócenie kredytu',
    overpaymentSavings: 'Oszczędności z nadpłat',
    overpaymentSummary: 'Efekt nadpłat',
    withoutOverpayments: 'Bez nadpłat',
    withOverpayments: 'Z nadpłatami',
    savings: 'Oszczędność',
} as const;

// Validation error messages in Polish
export const ERRORS = {
    required: 'To pole jest wymagane',
    propertyPriceMin: 'Cena nieruchomości musi być większa od 0',
    ownContributionMin: 'Wkład własny musi wynosić minimum 10% ceny nieruchomości',
    loanPeriodRange: 'Okres kredytowania musi wynosić od 5 do 35 lat',
    interestRateMin: 'Oprocentowanie musi być większe od 0',
    baseRateMin: 'Stopa bazowa nie może być ujemna',
    marginMin: 'Marża banku nie może być ujemna',
    nameRequired: 'Nazwa kalkulacji jest wymagana',
    nameMaxLength: 'Nazwa może mieć maksymalnie 100 znaków',
} as const;

// Default values for form
export const DEFAULT_INPUT: MortgageInput = {
    name: '',
    propertyPrice: 500000,
    ownContribution: 100000,
    loanPeriodYears: 25,
    repaymentType: 'annuity',
    baseInterestRate: 5.75,
    bankMargin: 2.0,
    bankCommissionPercent: 0,
    propertyValuationCost: 500,
    notaryCost: 2000,
    courtFees: 200,
    lowDownPaymentInsurance: {
        enabled: false,
        ratePercent: 3.5,
        durationMonths: 36,
    },
    bridgeInsurance: {
        enabled: false,
        ratePercent: 0.08,
        durationMonths: 6,
    },
    lifeInsurance: {
        enabled: false,
        monthlyCost: 100,
    },
    propertyInsurance: {
        enabled: false,
        annualCost: 500,
    },
    overpayment: {
        enabled: false,
        strategy: 'reduce_period',
        monthlyOverpayment: 0,
        oneTimeOverpayments: [],
    },
};

// Validation constraints
export const CONSTRAINTS = {
    minOwnContributionPercent: 10,
    minLoanPeriodYears: 5,
    maxLoanPeriodYears: 35,
    maxNameLength: 100,
} as const;

// Section names for form
export const SECTIONS = {
    property: 'Dane nieruchomości',
    loan: 'Parametry kredytu',
    interest: 'Oprocentowanie',
    fees: 'Prowizje i opłaty',
    insurance: 'Ubezpieczenia',
    overpayment: 'Nadpłaty',
} as const;
