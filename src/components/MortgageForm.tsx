import { useState, useEffect } from 'react';
import type { MortgageInput, MortgageCalculation, FormErrors, OverpaymentStrategy, OneTimeOverpayment } from '../types';
import { LABELS, SECTIONS, DEFAULT_INPUT, CONSTRAINTS } from '../constants';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { validateMortgageInput, calculateLTV, shouldSuggestLowDownPaymentInsurance } from '../utils/validators';
import { calculateMortgage } from '../utils/calculator';

interface MortgageFormProps {
    onCalculate: (input: MortgageInput, calculation: MortgageCalculation) => void;
    initialInput?: MortgageInput;
}

export function MortgageForm({ onCalculate, initialInput }: MortgageFormProps) {
    const [input, setInput] = useState<MortgageInput>(initialInput || DEFAULT_INPUT);
    const [errors, setErrors] = useState<FormErrors>({});
    const [ltv, setLtv] = useState(0);

    // Calculate LTV in real-time
    useEffect(() => {
        const newLtv = calculateLTV(input.propertyPrice, input.ownContribution);
        setLtv(newLtv);
    }, [input.propertyPrice, input.ownContribution]);

    const handleInputChange = (field: keyof MortgageInput, value: number | string | boolean) => {
        setInput(prev => ({ ...prev, [field]: value }));
        // Clear error when field changes
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    const handleInsuranceChange = (
        insuranceType: 'lowDownPaymentInsurance' | 'bridgeInsurance' | 'lifeInsurance' | 'propertyInsurance',
        field: string,
        value: number | boolean
    ) => {
        setInput(prev => ({
            ...prev,
            [insuranceType]: {
                ...prev[insuranceType],
                [field]: value,
            },
        }));
    };

    const handleOverpaymentChange = (field: string, value: number | boolean | OverpaymentStrategy) => {
        setInput(prev => ({
            ...prev,
            overpayment: {
                ...prev.overpayment,
                [field]: value,
            },
        }));
    };

    const addOneTimeOverpayment = () => {
        setInput(prev => ({
            ...prev,
            overpayment: {
                ...prev.overpayment,
                oneTimeOverpayments: [
                    ...prev.overpayment.oneTimeOverpayments,
                    { month: 12, amount: 10000 }
                ],
            },
        }));
    };

    const updateOneTimeOverpayment = (index: number, field: keyof OneTimeOverpayment, value: number) => {
        setInput(prev => ({
            ...prev,
            overpayment: {
                ...prev.overpayment,
                oneTimeOverpayments: prev.overpayment.oneTimeOverpayments.map((o, i) =>
                    i === index ? { ...o, [field]: value } : o
                ),
            },
        }));
    };

    const removeOneTimeOverpayment = (index: number) => {
        setInput(prev => ({
            ...prev,
            overpayment: {
                ...prev.overpayment,
                oneTimeOverpayments: prev.overpayment.oneTimeOverpayments.filter((_, i) => i !== index),
            },
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const validation = validateMortgageInput(input);
        if (!validation.valid) {
            setErrors(validation.errors);
            return;
        }

        const calculation = calculateMortgage(input);
        onCalculate(input, calculation);
    };

    const loanAmount = input.propertyPrice - input.ownContribution;
    const totalInterestRate = input.baseInterestRate + input.bankMargin;
    const bankCommissionAmount = loanAmount * (input.bankCommissionPercent / 100);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mortgage Name */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <label className="block">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.mortgageName}</span>
                    <input
                        type="text"
                        value={input.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="np. Mieszkanie Warszawa"
                        className={`mt-1 block w-full rounded-lg border ${errors.name ? 'border-red-300' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                            } px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500`}
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                </label>
            </div>

            {/* Property Section */}
            <details className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700" open>
                <summary className="px-6 py-4 cursor-pointer font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-xl">
                    {SECTIONS.property}
                </summary>
                <div className="px-6 pb-6 space-y-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.propertyPrice} (PLN)</span>
                            <input
                                type="number"
                                value={input.propertyPrice}
                                onChange={(e) => handleInputChange('propertyPrice', Number(e.target.value))}
                                min="0"
                                step="1000"
                                className={`mt-1 block w-full rounded-lg border ${errors.propertyPrice ? 'border-red-300' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                    } px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500`}
                            />
                            {errors.propertyPrice && <p className="mt-1 text-sm text-red-600">{errors.propertyPrice}</p>}
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.ownContribution} (PLN)</span>
                            <input
                                type="number"
                                value={input.ownContribution}
                                onChange={(e) => handleInputChange('ownContribution', Number(e.target.value))}
                                min="0"
                                step="1000"
                                className={`mt-1 block w-full rounded-lg border ${errors.ownContribution ? 'border-red-300' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                    } px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500`}
                            />
                            {errors.ownContribution && <p className="mt-1 text-sm text-red-600">{errors.ownContribution}</p>}
                            <p className="mt-1 text-xs text-gray-500">
                                Min. {CONSTRAINTS.minOwnContributionPercent}% ({formatCurrency(input.propertyPrice * CONSTRAINTS.minOwnContributionPercent / 100)})
                            </p>
                        </label>
                    </div>

                    {/* Calculated values */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="bg-gray-50 rounded-lg p-4">
                            <span className="text-sm text-gray-600">{LABELS.loanAmount}</span>
                            <p className="text-xl font-semibold text-gray-900">{formatCurrency(loanAmount)}</p>
                        </div>
                        <div className={`rounded-lg p-4 ${ltv > 80 ? 'bg-amber-50' : 'bg-gray-50'}`}>
                            <span className="text-sm text-gray-600">{LABELS.ltv}</span>
                            <p className={`text-xl font-semibold ${ltv > 80 ? 'text-amber-600' : 'text-gray-900'}`}>
                                {formatPercent(ltv)}
                            </p>
                            {shouldSuggestLowDownPaymentInsurance(ltv) && (
                                <p className="text-xs text-amber-600 mt-1">
                                    LTV powyżej 80% - rozważ ubezpieczenie niskiego wkładu
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </details>

            {/* Loan Parameters Section */}
            <details className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700" open>
                <summary className="px-6 py-4 cursor-pointer font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-xl">
                    {SECTIONS.loan}
                </summary>
                <div className="px-6 pb-6 space-y-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.loanPeriodYears}</span>
                            <input
                                type="number"
                                value={input.loanPeriodYears}
                                onChange={(e) => handleInputChange('loanPeriodYears', Number(e.target.value))}
                                min={CONSTRAINTS.minLoanPeriodYears}
                                max={CONSTRAINTS.maxLoanPeriodYears}
                                className={`mt-1 block w-full rounded-lg border ${errors.loanPeriodYears ? 'border-red-300' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                    } px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500`}
                            />
                            {errors.loanPeriodYears && <p className="mt-1 text-sm text-red-600">{errors.loanPeriodYears}</p>}
                            <p className="mt-1 text-xs text-gray-500">
                                {CONSTRAINTS.minLoanPeriodYears}-{CONSTRAINTS.maxLoanPeriodYears} lat ({input.loanPeriodYears * 12} miesięcy)
                            </p>
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.repaymentType}</span>
                            <select
                                value={input.repaymentType}
                                onChange={(e) => handleInputChange('repaymentType', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500"
                            >
                                <option value="annuity">{LABELS.annuity}</option>
                                <option value="linear">{LABELS.linear}</option>
                            </select>
                        </label>
                    </div>
                </div>
            </details>

            {/* Interest Rate Section */}
            <details className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700" open>
                <summary className="px-6 py-4 cursor-pointer font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-xl">
                    {SECTIONS.interest}
                </summary>
                <div className="px-6 pb-6 space-y-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.baseInterestRate} (%)</span>
                            <input
                                type="number"
                                value={input.baseInterestRate}
                                onChange={(e) => handleInputChange('baseInterestRate', Number(e.target.value))}
                                min="0"
                                step="0.01"
                                className={`mt-1 block w-full rounded-lg border ${errors.baseInterestRate ? 'border-red-300' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                    } px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500`}
                            />
                            {errors.baseInterestRate && <p className="mt-1 text-sm text-red-600">{errors.baseInterestRate}</p>}
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.bankMargin} (%)</span>
                            <input
                                type="number"
                                value={input.bankMargin}
                                onChange={(e) => handleInputChange('bankMargin', Number(e.target.value))}
                                min="0"
                                step="0.01"
                                className={`mt-1 block w-full rounded-lg border ${errors.bankMargin ? 'border-red-300' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                    } px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500`}
                            />
                            {errors.bankMargin && <p className="mt-1 text-sm text-red-600">{errors.bankMargin}</p>}
                        </label>

                        <div className="bg-primary-50 rounded-lg p-4">
                            <span className="text-sm text-primary-700">{LABELS.totalInterestRate}</span>
                            <p className="text-xl font-semibold text-primary-900">{formatPercent(totalInterestRate)}</p>
                            {errors.totalInterestRate && <p className="mt-1 text-sm text-red-600">{errors.totalInterestRate}</p>}
                        </div>
                    </div>
                </div>
            </details>

            {/* Fees Section */}
            <details className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <summary className="px-6 py-4 cursor-pointer font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-xl">
                    {SECTIONS.fees}
                </summary>
                <div className="px-6 pb-6 space-y-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.bankCommissionPercent}</span>
                            <input
                                type="number"
                                value={input.bankCommissionPercent}
                                onChange={(e) => handleInputChange('bankCommissionPercent', Number(e.target.value))}
                                min="0"
                                step="0.1"
                                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                {LABELS.bankCommissionAmount}: {formatCurrency(bankCommissionAmount)}
                            </p>
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.propertyValuationCost} (PLN)</span>
                            <input
                                type="number"
                                value={input.propertyValuationCost}
                                onChange={(e) => handleInputChange('propertyValuationCost', Number(e.target.value))}
                                min="0"
                                step="100"
                                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500"
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.notaryCost} (PLN)</span>
                            <input
                                type="number"
                                value={input.notaryCost}
                                onChange={(e) => handleInputChange('notaryCost', Number(e.target.value))}
                                min="0"
                                step="100"
                                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500"
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.courtFees} (PLN)</span>
                            <input
                                type="number"
                                value={input.courtFees}
                                onChange={(e) => handleInputChange('courtFees', Number(e.target.value))}
                                min="0"
                                step="50"
                                className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2.5 focus:border-primary-500 focus:ring-primary-500"
                            />
                        </label>
                    </div>
                </div>
            </details>

            {/* Insurance Section */}
            <details className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <summary className="px-6 py-4 cursor-pointer font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-xl">
                    {SECTIONS.insurance}
                </summary>
                <div className="px-6 pb-6 space-y-6 border-t border-gray-100 pt-4">
                    {/* Low Down Payment Insurance */}
                    <div className={`p-4 rounded-lg ${input.lowDownPaymentInsurance.enabled ? 'bg-primary-50' : 'bg-gray-50'}`}>
                        <label className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                checked={input.lowDownPaymentInsurance.enabled}
                                onChange={(e) => handleInsuranceChange('lowDownPaymentInsurance', 'enabled', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-primary-600 focus:ring-primary-500"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">{LABELS.lowDownPaymentInsurance}</span>
                        </label>
                        {input.lowDownPaymentInsurance.enabled && (
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.ratePercent}</span>
                                    <input
                                        type="number"
                                        value={input.lowDownPaymentInsurance.ratePercent}
                                        onChange={(e) => handleInsuranceChange('lowDownPaymentInsurance', 'ratePercent', Number(e.target.value))}
                                        min="0"
                                        step="0.1"
                                        className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.durationMonths}</span>
                                    <input
                                        type="number"
                                        value={input.lowDownPaymentInsurance.durationMonths}
                                        onChange={(e) => handleInsuranceChange('lowDownPaymentInsurance', 'durationMonths', Number(e.target.value))}
                                        min="1"
                                        className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Bridge Insurance */}
                    <div className={`p-4 rounded-lg ${input.bridgeInsurance.enabled ? 'bg-primary-50' : 'bg-gray-50'}`}>
                        <label className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                checked={input.bridgeInsurance.enabled}
                                onChange={(e) => handleInsuranceChange('bridgeInsurance', 'enabled', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-primary-600 focus:ring-primary-500"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">{LABELS.bridgeInsurance}</span>
                        </label>
                        {input.bridgeInsurance.enabled && (
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.ratePercent} (miesięcznie)</span>
                                    <input
                                        type="number"
                                        value={input.bridgeInsurance.ratePercent}
                                        onChange={(e) => handleInsuranceChange('bridgeInsurance', 'ratePercent', Number(e.target.value))}
                                        min="0"
                                        step="0.01"
                                        className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.durationMonths}</span>
                                    <input
                                        type="number"
                                        value={input.bridgeInsurance.durationMonths}
                                        onChange={(e) => handleInsuranceChange('bridgeInsurance', 'durationMonths', Number(e.target.value))}
                                        min="1"
                                        className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Life Insurance */}
                    <div className={`p-4 rounded-lg ${input.lifeInsurance.enabled ? 'bg-primary-50' : 'bg-gray-50'}`}>
                        <label className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                checked={input.lifeInsurance.enabled}
                                onChange={(e) => handleInsuranceChange('lifeInsurance', 'enabled', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-primary-600 focus:ring-primary-500"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">{LABELS.lifeInsurance}</span>
                        </label>
                        {input.lifeInsurance.enabled && (
                            <div className="mt-4">
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.monthlyCost} (PLN)</span>
                                    <input
                                        type="number"
                                        value={input.lifeInsurance.monthlyCost}
                                        onChange={(e) => handleInsuranceChange('lifeInsurance', 'monthlyCost', Number(e.target.value))}
                                        min="0"
                                        step="10"
                                        className="mt-1 block w-full max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Property Insurance */}
                    <div className={`p-4 rounded-lg ${input.propertyInsurance.enabled ? 'bg-primary-50' : 'bg-gray-50'}`}>
                        <label className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                checked={input.propertyInsurance.enabled}
                                onChange={(e) => handleInsuranceChange('propertyInsurance', 'enabled', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-primary-600 focus:ring-primary-500"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">{LABELS.propertyInsurance}</span>
                        </label>
                        {input.propertyInsurance.enabled && (
                            <div className="mt-4">
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.annualCost} (PLN)</span>
                                    <input
                                        type="number"
                                        value={input.propertyInsurance.annualCost}
                                        onChange={(e) => handleInsuranceChange('propertyInsurance', 'annualCost', Number(e.target.value))}
                                        min="0"
                                        step="50"
                                        className="mt-1 block w-full max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>
                            </div>
                        )}
                    </div>
                </div>
            </details>

            {/* Overpayments Section */}
            <details className="group bg-white rounded-xl shadow-sm border border-gray-100">
                <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                    <h2 className="text-lg font-semibold text-gray-900">{SECTIONS.overpayment}</h2>
                    <svg
                        className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </summary>
                <div className="p-5 pt-0 space-y-4">
                    {/* Enable Overpayments */}
                    <div className={`p-4 rounded-lg ${input.overpayment.enabled ? 'bg-primary-50' : 'bg-gray-50'}`}>
                        <label className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                checked={input.overpayment.enabled}
                                onChange={(e) => handleOverpaymentChange('enabled', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-primary-600 focus:ring-primary-500"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">{LABELS.overpaymentEnabled}</span>
                        </label>
                        {input.overpayment.enabled && (
                            <div className="mt-4 space-y-4">
                                {/* Strategy Selection */}
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.overpaymentStrategy}</span>
                                    <select
                                        value={input.overpayment.strategy}
                                        onChange={(e) => handleOverpaymentChange('strategy', e.target.value as OverpaymentStrategy)}
                                        className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    >
                                        <option value="reduce_period">{LABELS.reducePeriod}</option>
                                        <option value="reduce_installment">{LABELS.reduceInstallment}</option>
                                    </select>
                                </label>
                                <p className="text-xs text-gray-500">
                                    {input.overpayment.strategy === 'reduce_period'
                                        ? 'Nadpłaty skrócą okres kredytowania, rata pozostanie bez zmian.'
                                        : 'Nadpłaty obniżą wysokość raty, okres kredytowania pozostanie bez zmian.'}
                                </p>

                                {/* Monthly Overpayment */}
                                <label className="block">
                                    <span className="text-sm text-gray-600">{LABELS.monthlyOverpayment} (PLN)</span>
                                    <input
                                        type="number"
                                        value={input.overpayment.monthlyOverpayment}
                                        onChange={(e) => handleOverpaymentChange('monthlyOverpayment', Number(e.target.value))}
                                        min="0"
                                        step="100"
                                        className="mt-1 block w-full max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                                    />
                                </label>

                                {/* One-time Overpayments */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{LABELS.oneTimeOverpayments}</span>
                                        <button
                                            type="button"
                                            onClick={addOneTimeOverpayment}
                                            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                                        >
                                            + Dodaj nadpłatę
                                        </button>
                                    </div>
                                    {input.overpayment.oneTimeOverpayments.length > 0 ? (
                                        <div className="space-y-2">
                                            {input.overpayment.oneTimeOverpayments.map((overpayment, index) => (
                                                <div key={index} className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-200">
                                                    <label className="flex-1">
                                                        <span className="text-xs text-gray-500">Miesiąc</span>
                                                        <input
                                                            type="number"
                                                            value={overpayment.month}
                                                            onChange={(e) => updateOneTimeOverpayment(index, 'month', Number(e.target.value))}
                                                            min="1"
                                                            max={input.loanPeriodYears * 12}
                                                            className="mt-1 block w-full rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-sm"
                                                        />
                                                    </label>
                                                    <label className="flex-1">
                                                        <span className="text-xs text-gray-500">Kwota (PLN)</span>
                                                        <input
                                                            type="number"
                                                            value={overpayment.amount}
                                                            onChange={(e) => updateOneTimeOverpayment(index, 'amount', Number(e.target.value))}
                                                            min="0"
                                                            step="1000"
                                                            className="mt-1 block w-full rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-sm"
                                                        />
                                                    </label>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOneTimeOverpayment(index)}
                                                        className="mt-4 p-1 text-red-500 hover:text-red-700"
                                                        title="Usuń"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">Brak jednorazowych nadpłat</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </details>

            {/* Submit Button */}
            <button
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors shadow-sm"
            >
                {LABELS.calculate}
            </button>
        </form>
    );
}
