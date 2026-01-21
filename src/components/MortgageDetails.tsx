import type { MortgageInput, MortgageCalculation } from '../types';
import { LABELS } from '../constants';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface MortgageDetailsProps {
    input: MortgageInput;
    calculation: MortgageCalculation;
}

export function MortgageDetails({ input, calculation }: MortgageDetailsProps) {
    const hasOverpayments = input.overpayment.enabled &&
        (input.overpayment.monthlyOverpayment > 0 || input.overpayment.oneTimeOverpayments.length > 0);

    return (
        <div className="space-y-6">
            {/* Overpayment Savings Banner */}
            {hasOverpayments && (calculation.interestSaved > 0 || calculation.monthsSaved > 0) && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-lg font-semibold text-green-800">{LABELS.overpaymentSavings}</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white/70 rounded-lg p-4">
                            <p className="text-sm text-gray-600">{LABELS.interestSaved}</p>
                            <p className="text-2xl font-bold text-green-600">
                                {formatCurrency(calculation.interestSaved)}
                            </p>
                        </div>
                        <div className="bg-white/70 rounded-lg p-4">
                            <p className="text-sm text-gray-600">{LABELS.monthsSaved}</p>
                            <p className="text-2xl font-bold text-green-600">
                                {calculation.monthsSaved} mies.
                                {calculation.monthsSaved >= 12 && (
                                    <span className="text-sm font-normal text-gray-500 ml-1">
                                        ({Math.floor(calculation.monthsSaved / 12)} lat {calculation.monthsSaved % 12} mies.)
                                    </span>
                                )}
                            </p>
                        </div>
                        <div className="bg-white/70 rounded-lg p-4">
                            <p className="text-sm text-gray-600">{LABELS.totalOverpayments}</p>
                            <p className="text-2xl font-bold text-blue-600">
                                {formatCurrency(calculation.totalOverpayments)}
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        <p>
                            <span className="font-medium">Strategia nadpłat:</span>{' '}
                            {input.overpayment.strategy === 'reduce_period'
                                ? 'Skrócenie okresu kredytowania (stała rata)'
                                : 'Obniżenie raty (stały okres)'}
                        </p>
                        {calculation.actualPeriodMonths !== calculation.loanPeriodMonths && (
                            <p className="mt-1">
                                <span className="font-medium">Rzeczywisty okres spłaty:</span>{' '}
                                {Math.floor(calculation.actualPeriodMonths / 12)} lat {calculation.actualPeriodMonths % 12} mies.
                                <span className="text-gray-400"> (zamiast {input.loanPeriodYears} lat)</span>
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Loan Amount */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.loanAmount}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                        {formatCurrency(calculation.loanAmount)}
                    </p>
                </div>

                {/* Loan Period */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.loanPeriodYears}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                        {hasOverpayments && calculation.actualPeriodMonths !== calculation.loanPeriodMonths ? (
                            <>
                                {Math.floor(calculation.actualPeriodMonths / 12)} lat
                                <span className="text-sm font-normal text-gray-400 line-through ml-2">
                                    {input.loanPeriodYears} lat
                                </span>
                            </>
                        ) : (
                            <>{input.loanPeriodYears} lat</>
                        )}
                    </p>
                    <p className="text-sm text-gray-500">{calculation.actualPeriodMonths} miesięcy</p>
                </div>

                {/* Interest Rate */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.totalInterestRate}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                        {formatPercent(calculation.totalInterestRate)}
                    </p>
                </div>

                {/* LTV */}
                <div className={`rounded-xl shadow-sm border p-5 ${calculation.ltv > 80
                    ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700'
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                    }`}>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.ltv}</p>
                    <p className={`text-2xl font-bold mt-1 ${calculation.ltv > 80 ? 'text-amber-600' : 'text-gray-900 dark:text-white'
                        }`}>
                        {formatPercent(calculation.ltv)}
                    </p>
                </div>
            </div>

            {/* Monthly Payments */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Rata miesięczna</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.firstInstallment}</p>
                        <p className="text-3xl font-bold text-primary-600 mt-1">
                            {formatCurrency(calculation.firstInstallment)}
                        </p>
                    </div>
                    {input.repaymentType === 'linear' && (
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.lastInstallment}</p>
                            <p className="text-3xl font-bold text-green-600 mt-1">
                                {formatCurrency(calculation.lastInstallment)}
                            </p>
                        </div>
                    )}
                    <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{LABELS.averageInstallment}</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(calculation.averageInstallment)}
                        </p>
                    </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                    {input.repaymentType === 'annuity' ? LABELS.annuity : LABELS.linear}
                </p>
            </div>

            {/* Total Costs */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Podsumowanie kosztów</h3>
                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">{LABELS.totalCapitalPaid}</span>
                        <span className="font-semibold text-gray-900">{formatCurrency(calculation.totalCapitalPaid)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">{LABELS.totalInterestPaid}</span>
                        <div className="text-right">
                            <span className="font-semibold text-red-600">{formatCurrency(calculation.totalInterestPaid)}</span>
                            {hasOverpayments && calculation.interestSaved > 0 && (
                                <p className="text-xs text-green-600">-{formatCurrency(calculation.interestSaved)} dzięki nadpłatom</p>
                            )}
                        </div>
                    </div>
                    {hasOverpayments && calculation.totalOverpayments > 0 && (
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600">{LABELS.totalOverpayments}</span>
                            <span className="font-semibold text-blue-600">{formatCurrency(calculation.totalOverpayments)}</span>
                        </div>
                    )}
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">{LABELS.totalInsuranceCost}</span>
                        <span className="font-semibold text-amber-600">{formatCurrency(calculation.totalInsuranceCost)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">{LABELS.totalCommissions}</span>
                        <span className="font-semibold text-purple-600">{formatCurrency(calculation.totalCommissions)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Inne koszty (wycena, notariusz, sąd)</span>
                        <span className="font-semibold text-gray-600">{formatCurrency(calculation.totalAdditionalCosts)}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 bg-gray-50 -mx-6 px-6 mt-4">
                        <span className="font-semibold text-gray-900">{LABELS.totalCreditCost}</span>
                        <span className="text-xl font-bold text-red-600">{formatCurrency(calculation.totalCreditCost)}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 bg-primary-50 -mx-6 px-6">
                        <span className="font-semibold text-primary-900">{LABELS.totalAmountToRepay}</span>
                        <span className="text-xl font-bold text-primary-700">{formatCurrency(calculation.totalAmountToRepay)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
