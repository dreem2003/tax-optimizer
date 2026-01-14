// Core Tax Calculation Engine
// Orchestrates tax calculation using modular rules

import type {
    TaxFacts,
    TaxCalculation,
    TaxLineItem,
    CreditResult,
    AuditRiskItem,
    AuditRisk,
} from '@/types/tax';
import {
    TAX_YEAR,
    calculateTaxFromBrackets,
    getStandardDeduction,
} from '@/lib/rules/ty2025/constants';

// ============================================================
// Main Calculation Function
// ============================================================

export function calculateTax(facts: TaxFacts): TaxCalculation {
    const lineItems: TaxLineItem[] = [];
    const auditRiskItems: AuditRiskItem[] = [];

    // Step 1: Calculate Gross Income
    const totalWages = facts.w2Income.reduce((sum, w2) => sum + w2.wagesTipsOther, 0);
    const totalInterest = facts.interestIncome
        .filter(i => !i.isTaxExempt)
        .reduce((sum, i) => sum + i.amount, 0);
    const totalDividends = facts.dividendIncome.reduce(
        (sum, d) => sum + d.ordinaryDividends,
        0
    );
    const scheduleCNetIncome = facts.scheduleC?.netProfit ?? 0;
    const grossIncome = totalWages + totalInterest + totalDividends + scheduleCNetIncome + facts.otherIncome;

    lineItems.push({
        id: 'wages',
        category: 'income',
        name: 'Wages, Salaries, Tips',
        amount: totalWages,
        formLine: 'Form 1040, Line 1',
        explanation: `Total from ${facts.w2Income.length} W-2(s)`,
    });

    if (totalInterest > 0) {
        lineItems.push({
            id: 'interest',
            category: 'income',
            name: 'Taxable Interest',
            amount: totalInterest,
            formLine: 'Form 1040, Line 2b',
            explanation: 'Interest income from banks and investments',
        });
    }

    if (totalDividends > 0) {
        lineItems.push({
            id: 'dividends',
            category: 'income',
            name: 'Ordinary Dividends',
            amount: totalDividends,
            formLine: 'Form 1040, Line 3b',
            explanation: 'Dividend income from investments',
        });
    }

    if (scheduleCNetIncome !== 0) {
        lineItems.push({
            id: 'schedule-c',
            category: 'income',
            name: 'Business Income (Schedule C)',
            amount: scheduleCNetIncome,
            formLine: 'Form 1040, Line 3',
            explanation: facts.scheduleC?.businessName || 'Self-employment income',
        });

        // Schedule C has higher audit risk
        if (scheduleCNetIncome < 0) {
            auditRiskItems.push({
                area: 'Schedule C Loss',
                riskLevel: 'high',
                reason: 'Business losses can trigger additional IRS scrutiny',
                recommendation: 'Ensure all expenses are properly documented and ordinary/necessary',
            });
        }
    }

    // Step 2: Calculate Adjustments to Income
    let totalAdjustments = 0;

    if (facts.studentLoanInterest > 0) {
        const studentLoanDeduction = Math.min(facts.studentLoanInterest, 2500);
        totalAdjustments += studentLoanDeduction;
        lineItems.push({
            id: 'student-loan-interest',
            category: 'adjustment',
            name: 'Student Loan Interest Deduction',
            amount: studentLoanDeduction,
            formLine: 'Schedule 1, Line 21',
            explanation: 'Deduction for interest paid on qualified student loans',
        });
    }

    if (facts.hsaContributions > 0) {
        totalAdjustments += facts.hsaContributions;
        lineItems.push({
            id: 'hsa',
            category: 'adjustment',
            name: 'HSA Deduction',
            amount: facts.hsaContributions,
            formLine: 'Schedule 1, Line 13',
            explanation: 'Health Savings Account contributions',
        });
    }

    if (facts.traditionalIraContributions > 0) {
        totalAdjustments += facts.traditionalIraContributions;
        lineItems.push({
            id: 'ira',
            category: 'adjustment',
            name: 'IRA Deduction',
            amount: facts.traditionalIraContributions,
            formLine: 'Schedule 1, Line 20',
            explanation: 'Traditional IRA contributions',
        });
    }

    if (facts.selfEmploymentTaxDeduction > 0) {
        totalAdjustments += facts.selfEmploymentTaxDeduction;
        lineItems.push({
            id: 'se-tax-deduction',
            category: 'adjustment',
            name: 'Self-Employment Tax Deduction',
            amount: facts.selfEmploymentTaxDeduction,
            formLine: 'Schedule 1, Line 15',
            explanation: 'Deductible portion of self-employment tax',
        });
    }

    if (facts.educatorExpenses > 0) {
        const educatorDeduction = Math.min(facts.educatorExpenses, 300);
        totalAdjustments += educatorDeduction;
        lineItems.push({
            id: 'educator-expenses',
            category: 'adjustment',
            name: 'Educator Expenses',
            amount: educatorDeduction,
            formLine: 'Schedule 1, Line 11',
            explanation: 'Unreimbursed educator expenses (up to $300)',
        });
    }

    const adjustedGrossIncome = grossIncome - totalAdjustments;

    // Step 3: Calculate Deductions (Standard vs Itemized)
    const taxpayerAge = calculateAge(facts.dateOfBirth);
    const spouseAge = facts.spouseDateOfBirth ? calculateAge(facts.spouseDateOfBirth) : undefined;

    const standardDeduction = getStandardDeduction(
        facts.filingStatus,
        taxpayerAge,
        facts.isBlind,
        spouseAge,
        facts.spouseIsBlind
    );

    const itemizedDeduction = calculateItemizedDeductions(facts, lineItems, auditRiskItems);

    const deductionUsed = itemizedDeduction > standardDeduction ? 'itemized' : 'standard';
    const deductionAmount = Math.max(standardDeduction, itemizedDeduction);

    lineItems.push({
        id: 'deduction',
        category: 'deduction',
        name: deductionUsed === 'standard' ? 'Standard Deduction' : 'Itemized Deductions',
        amount: deductionAmount,
        formLine: 'Form 1040, Line 12',
        explanation: deductionUsed === 'standard'
            ? `Standard deduction for ${formatFilingStatus(facts.filingStatus)}`
            : 'Total itemized deductions (Schedule A)',
    });

    // Step 4: Calculate Taxable Income
    const taxableIncome = Math.max(0, adjustedGrossIncome - deductionAmount);

    // Step 5: Calculate Tax Before Credits
    const taxBeforeCredits = calculateTaxFromBrackets(taxableIncome, facts.filingStatus);

    // Step 6: Calculate Credits
    const credits = calculateCredits(facts, adjustedGrossIncome, taxBeforeCredits, lineItems);
    const nonRefundableCredits = credits.filter(c => !c.isRefundable);
    const refundableCredits = credits.filter(c => c.isRefundable);

    const totalNonRefundable = Math.min(
        nonRefundableCredits.reduce((sum, c) => sum + c.amount, 0),
        taxBeforeCredits
    );
    const totalRefundable = refundableCredits.reduce((sum, c) => sum + c.amount, 0);
    const totalCredits = totalNonRefundable + totalRefundable;

    // Step 7: Calculate Final Tax
    const totalTax = Math.max(0, taxBeforeCredits - totalNonRefundable);

    // Step 8: Calculate Withholding and Payments
    const totalWithholding = facts.w2Income.reduce((sum, w2) => sum + w2.federalWithheld, 0);
    const estimatedPayments = 0; // Future: add estimated tax payments

    // Step 9: Calculate Refund or Amount Owed
    const refundOrOwed = totalWithholding + estimatedPayments + totalRefundable - totalTax;

    return {
        taxYear: TAX_YEAR,
        filingStatus: facts.filingStatus,
        totalWages,
        totalInterest,
        totalDividends,
        scheduleCNetIncome,
        grossIncome,
        totalAdjustments,
        adjustedGrossIncome,
        standardDeduction,
        itemizedDeduction,
        deductionUsed,
        deductionAmount,
        taxableIncome,
        taxBeforeCredits,
        credits,
        totalCredits,
        totalTax,
        totalWithholding,
        estimatedPayments,
        refundOrOwed,
        lineItems,
        auditRiskItems,
    };
}

// ============================================================
// Itemized Deductions Calculation
// ============================================================

function calculateItemizedDeductions(
    facts: TaxFacts,
    lineItems: TaxLineItem[],
    auditRiskItems: AuditRiskItem[]
): number {
    let total = 0;

    // Medical Expenses (only amount exceeding 7.5% of AGI)
    // Note: This requires AGI, so we'd need to calculate it first
    // For now, simplified version

    // SALT Deduction (capped at $10,000)
    if (facts.saltPaid > 0) {
        const saltLimit = facts.filingStatus === 'married_filing_separately' ? 5000 : 10000;
        const saltDeduction = Math.min(facts.saltPaid, saltLimit);
        total += saltDeduction;
        lineItems.push({
            id: 'salt',
            category: 'deduction',
            name: 'State and Local Taxes (SALT)',
            amount: saltDeduction,
            formLine: 'Schedule A, Line 5e',
            explanation: `State/local taxes paid (capped at $${saltLimit.toLocaleString()})`,
        });
    }

    // Mortgage Interest
    if (facts.mortgageInterest > 0) {
        total += facts.mortgageInterest;
        lineItems.push({
            id: 'mortgage-interest',
            category: 'deduction',
            name: 'Mortgage Interest',
            amount: facts.mortgageInterest,
            formLine: 'Schedule A, Line 8',
            explanation: 'Interest paid on qualified home mortgage',
        });
    }

    // Charitable Contributions
    const totalCharitable = facts.charitableContributions.reduce((sum, c) => sum + c.amount, 0);
    if (totalCharitable > 0) {
        total += totalCharitable;
        lineItems.push({
            id: 'charitable',
            category: 'deduction',
            name: 'Charitable Contributions',
            amount: totalCharitable,
            formLine: 'Schedule A, Line 11',
            explanation: `Donations to qualified organizations`,
        });

        // Check for high charitable as percentage of income
        // This would need AGI calculation first
        const hasPropertyDonations = facts.charitableContributions.some(c => c.type === 'property');
        if (hasPropertyDonations) {
            auditRiskItems.push({
                area: 'Non-Cash Charitable Contributions',
                riskLevel: 'medium',
                reason: 'Property donations require additional documentation',
                recommendation: 'Keep receipts and appraisals for donated property',
            });
        }
    }

    return total;
}

// ============================================================
// Credits Calculation
// ============================================================

function calculateCredits(
    facts: TaxFacts,
    agi: number,
    taxBeforeCredits: number,
    lineItems: TaxLineItem[]
): CreditResult[] {
    const credits: CreditResult[] = [];

    // Child Tax Credit
    const ctcResult = calculateChildTaxCredit(facts, agi);
    if (ctcResult.credit > 0 || ctcResult.additionalCredit > 0) {
        if (ctcResult.credit > 0) {
            credits.push({
                creditId: 'ctc',
                name: 'Child Tax Credit',
                amount: Math.min(ctcResult.credit, taxBeforeCredits),
                isRefundable: false,
                explanation: `$2,000 per qualifying child under 17`,
            });
            lineItems.push({
                id: 'ctc',
                category: 'credit',
                name: 'Child Tax Credit',
                amount: Math.min(ctcResult.credit, taxBeforeCredits),
                formLine: 'Form 1040, Line 19',
                explanation: `Credit for ${ctcResult.qualifyingChildren} qualifying child(ren)`,
            });
        }
        if (ctcResult.additionalCredit > 0) {
            credits.push({
                creditId: 'actc',
                name: 'Additional Child Tax Credit',
                amount: ctcResult.additionalCredit,
                isRefundable: true,
                explanation: 'Refundable portion of the Child Tax Credit',
            });
        }
    }

    // EITC would be calculated here
    const eitcResult = calculateEITC(facts, agi);
    if (eitcResult > 0) {
        credits.push({
            creditId: 'eitc',
            name: 'Earned Income Tax Credit',
            amount: eitcResult,
            isRefundable: true,
            explanation: 'Credit for low-to-moderate income workers',
        });
        lineItems.push({
            id: 'eitc',
            category: 'credit',
            name: 'Earned Income Tax Credit',
            amount: eitcResult,
            formLine: 'Form 1040, Line 27',
            explanation: 'Credit for eligible workers with earned income',
        });
    }

    // Education Credits would be calculated here
    // Future: Add AOTC and LLC calculations

    return credits;
}

// ============================================================
// Child Tax Credit Calculation
// ============================================================

interface CTCResult {
    qualifyingChildren: number;
    credit: number;
    additionalCredit: number;
}

function calculateChildTaxCredit(facts: TaxFacts, agi: number): CTCResult {
    // Count qualifying children (under 17)
    const qualifyingChildren = facts.dependents.filter(dep => {
        const age = calculateAge(dep.dateOfBirth);
        return age < 17 && ['child', 'stepchild', 'foster_child'].includes(dep.relationship);
    }).length;

    if (qualifyingChildren === 0) {
        return { qualifyingChildren: 0, credit: 0, additionalCredit: 0 };
    }

    const baseCredit = qualifyingChildren * 2000;

    // Phase out thresholds
    const threshold = facts.filingStatus === 'married_filing_jointly' ? 400000 : 200000;

    let credit = baseCredit;
    if (agi > threshold) {
        const excess = Math.ceil((agi - threshold) / 1000) * 50;
        credit = Math.max(0, baseCredit - excess);
    }

    // Additional (refundable) portion calculation
    // Simplified: Up to $1,700 per child can be refundable
    const additionalCredit = Math.min(credit, qualifyingChildren * 1700);

    return {
        qualifyingChildren,
        credit,
        additionalCredit,
    };
}

// ============================================================
// EITC Calculation (Simplified)
// ============================================================

function calculateEITC(facts: TaxFacts, agi: number): number {
    // This is a simplified EITC calculation
    // Full implementation would include all eligibility tests

    const earnedIncome = facts.w2Income.reduce((sum, w2) => sum + w2.wagesTipsOther, 0) +
        (facts.scheduleC?.netProfit ?? 0);

    if (earnedIncome <= 0) return 0;

    // Count qualifying children for EITC
    const qualifyingChildren = Math.min(3, facts.dependents.filter(dep => {
        const age = calculateAge(dep.dateOfBirth);
        return age < 19 && dep.monthsLivedWithYou > 6;
    }).length);

    // Check income limits (simplified)
    const isMarried = facts.filingStatus === 'married_filing_jointly';
    const incomeLimit = isMarried
        ? [26341, 56634, 63318, 67449][qualifyingChildren]
        : [18591, 49084, 55768, 59899][qualifyingChildren];

    if (agi > incomeLimit || earnedIncome > incomeLimit) {
        return 0;
    }

    // Max credit by number of children
    const maxCredit = [632, 4213, 6960, 7830][qualifyingChildren];

    // This is a simplified calculation - full EITC has complex phase-in/phase-out
    // For MVP, we'll return an approximate value
    return Math.min(maxCredit, earnedIncome * 0.4);
}

// ============================================================
// Helper Functions
// ============================================================

function calculateAge(dateOfBirth: string): number {
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

function formatFilingStatus(status: string): string {
    const labels: Record<string, string> = {
        single: 'Single',
        married_filing_jointly: 'Married Filing Jointly',
        married_filing_separately: 'Married Filing Separately',
        head_of_household: 'Head of Household',
        qualifying_widow: 'Qualifying Surviving Spouse',
    };
    return labels[status] || status;
}

export { calculateAge, formatFilingStatus };
