import { Pie, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import type { MortgageCalculation } from '../types';
import { LABELS } from '../constants';
import { formatCurrency } from '../utils/formatters';

// Register Chart.js components
ChartJS.register(
    ArcElement,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface ChartsProps {
    calculation: MortgageCalculation;
}

export function Charts({ calculation }: ChartsProps) {
    // Pie chart data - Cost breakdown
    const pieData = {
        labels: [
            LABELS.chartCapital,
            LABELS.chartInterest,
            LABELS.chartInsurance,
            LABELS.chartFees,
        ],
        datasets: [
            {
                data: [
                    calculation.totalCapitalPaid,
                    calculation.totalInterestPaid,
                    calculation.totalInsuranceCost,
                    calculation.totalCommissions + calculation.totalAdditionalCosts,
                ],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',  // Blue - Capital
                    'rgba(239, 68, 68, 0.8)',    // Red - Interest
                    'rgba(245, 158, 11, 0.8)',   // Amber - Insurance
                    'rgba(139, 92, 246, 0.8)',   // Purple - Fees
                ],
                borderColor: [
                    'rgb(59, 130, 246)',
                    'rgb(239, 68, 68)',
                    'rgb(245, 158, 11)',
                    'rgb(139, 92, 246)',
                ],
                borderWidth: 2,
            },
        ],
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    padding: 20,
                    usePointStyle: true,
                    font: {
                        size: 12,
                    },
                },
            },
            tooltip: {
                callbacks: {
                    label: (context: { label: string; raw: unknown }) => {
                        const value = context.raw as number;
                        const total = calculation.totalAmountToRepay;
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
                    },
                },
            },
        },
    };

    // Line chart data - Remaining balance over time
    // Sample every N months for better performance
    const sampleRate = Math.max(1, Math.floor(calculation.schedule.length / 50));
    const sampledSchedule = calculation.schedule.filter((_, i) => i % sampleRate === 0 || i === calculation.schedule.length - 1);

    const lineData = {
        labels: sampledSchedule.map(p => {
            const date = new Date(p.date);
            return date.toLocaleDateString('pl-PL', { month: 'short', year: '2-digit' });
        }),
        datasets: [
            {
                label: LABELS.chartRemainingBalance,
                data: sampledSchedule.map(p => p.endingBalance),
                fill: true,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 2,
                tension: 0.3,
                pointRadius: 0,
                pointHoverRadius: 4,
            },
        ],
    };

    const lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                callbacks: {
                    label: (context: { raw: unknown }) => {
                        return formatCurrency(context.raw as number);
                    },
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    maxTicksLimit: 10,
                    font: {
                        size: 11,
                    },
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                ticks: {
                    callback: (value: unknown) => {
                        const numValue = value as number;
                        if (numValue >= 1000000) {
                            return `${(numValue / 1000000).toFixed(1)} mln`;
                        }
                        if (numValue >= 1000) {
                            return `${(numValue / 1000).toFixed(0)} tys.`;
                        }
                        return numValue;
                    },
                    font: {
                        size: 11,
                    },
                },
            },
        },
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Payment Breakdown Pie Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {LABELS.chartPaymentBreakdown}
                </h3>
                <div className="h-80">
                    <Pie data={pieData} options={pieOptions} />
                </div>
            </div>

            {/* Remaining Balance Line Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {LABELS.chartBalanceOverTime}
                </h3>
                <div className="h-80">
                    <Line data={lineData} options={lineOptions} />
                </div>
            </div>
        </div>
    );
}
