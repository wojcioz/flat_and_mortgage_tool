import type { MortgageInput, MortgageCalculation, MonthlyPayment } from '../types';
import { roundMoney } from './formatters';

/**
 * Calculate annuity payment (equal monthly installment)
 * Formula: R = K * r * (1+r)^n / ((1+r)^n - 1)
 */
export function calculateAnnuityPayment(
    principal: number,
    monthlyRate: number,
    months: number
): number {
    if (monthlyRate === 0) {
        return principal / months;
    }
    const factor = Math.pow(1 + monthlyRate, months);
    return principal * monthlyRate * factor / (factor - 1);
}

/**
 * Calculate linear payment for a given month
 * Capital is constant, interest decreases
 */
export function calculateLinearPayment(
    principal: number,
    remainingBalance: number,
    monthlyRate: number,
    totalMonths: number
): { capital: number; interest: number } {
    const capital = principal / totalMonths;
    const interest = remainingBalance * monthlyRate;
    return { capital, interest };
}

/**
 * Calculate insurance cost for a specific month
 */
export function calculateInsuranceCost(
    input: MortgageInput,
    monthIndex: number,
    remainingBalance: number,
    loanAmount: number
): number {
    let cost = 0;

    // Low down payment insurance (ubezpieczenie niskiego wkładu)
    if (input.lowDownPaymentInsurance.enabled && monthIndex <= input.lowDownPaymentInsurance.durationMonths) {
        const ltv = (loanAmount / input.propertyPrice) * 100;
        if (ltv > 80) {
            const amountAbove80 = loanAmount - (input.propertyPrice * 0.8);
            cost += (amountAbove80 * input.lowDownPaymentInsurance.ratePercent / 100) / 12;
        }
    }

    // Bridge insurance (ubezpieczenie pomostowe)
    if (input.bridgeInsurance.enabled && monthIndex <= input.bridgeInsurance.durationMonths) {
        cost += remainingBalance * (input.bridgeInsurance.ratePercent / 100);
    }

    // Life insurance
    if (input.lifeInsurance.enabled) {
        cost += input.lifeInsurance.monthlyCost;
    }

    // Property insurance (annual cost divided by 12)
    if (input.propertyInsurance.enabled) {
        cost += input.propertyInsurance.annualCost / 12;
    }

    return roundMoney(cost);
}

/**
 * Get overpayment for a specific month
 */
export function getOverpaymentForMonth(input: MortgageInput, monthIndex: number): number {
    if (!input.overpayment.enabled) return 0;

    let overpayment = input.overpayment.monthlyOverpayment || 0;

    // Add any one-time overpayments for this month
    const oneTime = input.overpayment.oneTimeOverpayments.find(o => o.month === monthIndex);
    if (oneTime) {
        overpayment += oneTime.amount;
    }

    return overpayment;
}

/**
 * Generate full payment schedule with overpayments
 */
export function generateSchedule(
    input: MortgageInput,
    loanAmount: number,
    monthlyRate: number,
    totalMonths: number
): MonthlyPayment[] {
    const schedule: MonthlyPayment[] = [];
    let remainingBalance = loanAmount;
    const startDate = new Date();
    startDate.setDate(1);

    // For reduce_installment strategy, we need to recalculate the installment after each overpayment
    let currentAnnuityPayment = input.repaymentType === 'annuity'
        ? calculateAnnuityPayment(loanAmount, monthlyRate, totalMonths)
        : 0;

    let remainingMonths = totalMonths;

    for (let month = 1; month <= totalMonths && remainingBalance > 0.01; month++) {
        const paymentDate = new Date(startDate);
        paymentDate.setMonth(startDate.getMonth() + month);

        let capitalPayment: number;
        let interestPayment: number;

        if (input.repaymentType === 'annuity') {
            interestPayment = remainingBalance * monthlyRate;
            capitalPayment = Math.min(currentAnnuityPayment - interestPayment, remainingBalance);
        } else {
            // Linear: recalculate capital based on remaining balance and months
            const linear = calculateLinearPayment(loanAmount, remainingBalance, monthlyRate, totalMonths);
            capitalPayment = Math.min(linear.capital, remainingBalance);
            interestPayment = linear.interest;
        }

        // Get overpayment for this month
        let overpayment = getOverpaymentForMonth(input, month);

        // Ensure overpayment doesn't exceed remaining balance after capital payment
        const maxOverpayment = remainingBalance - capitalPayment;
        overpayment = Math.min(overpayment, Math.max(0, maxOverpayment));

        const insuranceCost = calculateInsuranceCost(input, month, remainingBalance, loanAmount);
        const totalInstallment = capitalPayment + interestPayment + insuranceCost + overpayment;
        const endingBalance = remainingBalance - capitalPayment - overpayment;

        schedule.push({
            monthIndex: month,
            date: paymentDate.toISOString(),
            startingBalance: roundMoney(remainingBalance),
            capitalPayment: roundMoney(capitalPayment),
            interestPayment: roundMoney(interestPayment),
            insuranceCost: roundMoney(insuranceCost),
            overpayment: roundMoney(overpayment),
            totalInstallment: roundMoney(totalInstallment),
            endingBalance: roundMoney(Math.max(0, endingBalance)),
        });

        remainingBalance = endingBalance;
        remainingMonths--;

        // If using reduce_installment strategy, recalculate installment after overpayment
        if (input.overpayment.enabled &&
            input.overpayment.strategy === 'reduce_installment' &&
            overpayment > 0 &&
            remainingBalance > 0 &&
            input.repaymentType === 'annuity') {
            currentAnnuityPayment = calculateAnnuityPayment(remainingBalance, monthlyRate, remainingMonths);
        }
    }

    return schedule;
}

/**
 * Generate schedule WITHOUT overpayments (for comparison)
 */
export function generateScheduleWithoutOverpayments(
    input: MortgageInput,
    loanAmount: number,
    monthlyRate: number,
    totalMonths: number
): MonthlyPayment[] {
    const inputWithoutOverpayments = {
        ...input,
        overpayment: { ...input.overpayment, enabled: false }
    };
    return generateSchedule(inputWithoutOverpayments, loanAmount, monthlyRate, totalMonths);
}

/**
 * Main calculation function
 */
export function calculateMortgage(input: MortgageInput): MortgageCalculation {
    // Basic calculations
    const loanAmount = input.propertyPrice - input.ownContribution;
    const loanPeriodMonths = input.loanPeriodYears * 12;
    const totalInterestRate = input.baseInterestRate + input.bankMargin;
    const monthlyInterestRate = totalInterestRate / 100 / 12;
    const ltv = (loanAmount / input.propertyPrice) * 100;

    // Generate payment schedule (with overpayments if enabled)
    const schedule = generateSchedule(input, loanAmount, monthlyInterestRate, loanPeriodMonths);

    // Calculate for comparison (without overpayments)
    const scheduleWithoutOverpayments = input.overpayment.enabled
        ? generateScheduleWithoutOverpayments(input, loanAmount, monthlyInterestRate, loanPeriodMonths)
        : schedule;

    // Actual period (may be shorter due to overpayments)
    const actualPeriodMonths = schedule.length;

    // Calculate totals from schedule
    const totalCapitalPaid = schedule.reduce((sum, p) => sum + p.capitalPayment, 0);
    const totalInterestPaid = schedule.reduce((sum, p) => sum + p.interestPayment, 0);
    const totalInsuranceCost = schedule.reduce((sum, p) => sum + p.insuranceCost, 0);
    const totalOverpayments = schedule.reduce((sum, p) => sum + p.overpayment, 0);

    // Calculate savings from overpayments
    const interestWithoutOverpayments = scheduleWithoutOverpayments.reduce((sum, p) => sum + p.interestPayment, 0);
    const interestSaved = interestWithoutOverpayments - totalInterestPaid;
    const monthsSaved = loanPeriodMonths - actualPeriodMonths;

    // Commission
    const bankCommissionAmount = loanAmount * (input.bankCommissionPercent / 100);

    // Additional one-time costs
    const totalAdditionalCosts = input.propertyValuationCost + input.notaryCost + input.courtFees;

    // Total cost of credit
    const totalCommissions = bankCommissionAmount;
    const totalCreditCost = totalInterestPaid + totalInsuranceCost + totalCommissions + totalAdditionalCosts;
    const totalAmountToRepay = totalCapitalPaid + totalOverpayments + totalCreditCost;

    // Installment statistics (excluding overpayments for comparison)
    const regularPayments = schedule.map(p => p.capitalPayment + p.interestPayment + p.insuranceCost);
    const firstInstallment = regularPayments[0] || 0;
    const lastInstallment = regularPayments[regularPayments.length - 1] || 0;
    const averageInstallment = regularPayments.reduce((sum, p) => sum + p, 0) / regularPayments.length;

    return {
        loanAmount: roundMoney(loanAmount),
        loanPeriodMonths,
        actualPeriodMonths,
        totalInterestRate: roundMoney(totalInterestRate),
        monthlyInterestRate,
        ltv: roundMoney(ltv),
        firstInstallment: roundMoney(firstInstallment),
        lastInstallment: roundMoney(lastInstallment),
        averageInstallment: roundMoney(averageInstallment),
        totalCapitalPaid: roundMoney(totalCapitalPaid),
        totalInterestPaid: roundMoney(totalInterestPaid),
        totalInsuranceCost: roundMoney(totalInsuranceCost),
        totalOverpayments: roundMoney(totalOverpayments),
        totalCommissions: roundMoney(totalCommissions),
        totalAdditionalCosts: roundMoney(totalAdditionalCosts),
        totalCreditCost: roundMoney(totalCreditCost),
        totalAmountToRepay: roundMoney(totalAmountToRepay),
        interestSaved: roundMoney(interestSaved),
        monthsSaved,
        schedule,
    };
}
