import { useState } from 'react';
import type { MonthlyPayment } from '../types';
import { LABELS } from '../constants';
import { formatCurrency, formatShortDate } from '../utils/formatters';

interface PaymentTableProps {
    schedule: MonthlyPayment[];
}

export function PaymentTable({ schedule }: PaymentTableProps) {
    const [searchMonth, setSearchMonth] = useState('');

    const filteredSchedule = searchMonth
        ? schedule.filter(p => p.monthIndex === Number(searchMonth))
        : schedule;

    // Check if there are any overpayments in the schedule
    const hasOverpayments = schedule.some(p => p.overpayment > 0);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h3 className="text-lg font-semibold text-gray-900">Harmonogram spłat</h3>
                <div className="flex items-center gap-2">
                    <label htmlFor="searchMonth" className="text-sm text-gray-600">
                        Przejdź do miesiąca:
                    </label>
                    <input
                        id="searchMonth"
                        type="number"
                        min="1"
                        max={schedule.length}
                        value={searchMonth}
                        onChange={(e) => setSearchMonth(e.target.value)}
                        placeholder={`1-${schedule.length}`}
                        className="w-24 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:ring-primary-500"
                    />
                    {searchMonth && (
                        <button
                            onClick={() => setSearchMonth('')}
                            className="text-sm text-primary-600 hover:text-primary-700"
                        >
                            Pokaż wszystkie
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto">
                <div className="max-h-[600px] overflow-y-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.monthIndex}
                                </th>
                                <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.date}
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.startingBalance}
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.capitalPayment}
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.interestPayment}
                                </th>
                                {hasOverpayments && (
                                    <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap bg-green-50">
                                        {LABELS.overpayment}
                                    </th>
                                )}
                                <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.insuranceCost}
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap bg-primary-50">
                                    {LABELS.totalInstallment}
                                </th>
                                <th className="px-4 py-3 text-right font-medium text-gray-600 whitespace-nowrap">
                                    {LABELS.endingBalance}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredSchedule.map((payment) => (
                                <tr key={payment.monthIndex} className={`hover:bg-gray-50 ${payment.overpayment > 0 ? 'bg-green-50/30' : ''}`}>
                                    <td className="px-4 py-3 text-gray-900 font-medium">
                                        {payment.monthIndex}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                        {formatShortDate(new Date(payment.date))}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-900">
                                        {formatCurrency(payment.startingBalance)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-blue-600 font-medium">
                                        {formatCurrency(payment.capitalPayment)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-red-600">
                                        {formatCurrency(payment.interestPayment)}
                                    </td>
                                    {hasOverpayments && (
                                        <td className={`px-4 py-3 text-right font-medium ${payment.overpayment > 0 ? 'text-green-600 bg-green-50' : 'text-gray-400'}`}>
                                            {payment.overpayment > 0 ? formatCurrency(payment.overpayment) : '-'}
                                        </td>
                                    )}
                                    <td className="px-4 py-3 text-right text-amber-600">
                                        {formatCurrency(payment.insuranceCost)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-primary-700 bg-primary-50">
                                        {formatCurrency(payment.totalInstallment)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-600">
                                        {formatCurrency(payment.endingBalance)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50 text-sm text-gray-600">
                Łącznie {schedule.length} rat •
                Suma kapitału: {formatCurrency(schedule.reduce((sum, p) => sum + p.capitalPayment, 0))} •
                Suma odsetek: {formatCurrency(schedule.reduce((sum, p) => sum + p.interestPayment, 0))}
                {hasOverpayments && (
                    <> • Suma nadpłat: {formatCurrency(schedule.reduce((sum, p) => sum + p.overpayment, 0))}</>
                )}
            </div>
        </div>
    );
}
