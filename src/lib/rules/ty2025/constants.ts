// Tax Year 2025 Constants
// These values are projections based on IRS inflation adjustments
// Official values will be published by IRS in late 2024

import type { FilingStatus } from '@/types/tax';

export const TAX_YEAR = 2025;

// ============================================================
// Standard Deductions
// ============================================================

export const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
    single: 15000,
    married_filing_jointly: 30000,
    married_filing_separately: 15000,
    head_of_household: 22500,
    qualifying_widow: 30000,
};

// Additional deduction for age 65+ or blind
export const ADDITIONAL_STANDARD_DEDUCTION = {
    single_or_hoh: 1950,
    married: 1550,
};

// ============================================================
// Tax Brackets (Projected for 2025)
// ============================================================

interface TaxBracket {
    min: number;
    max: number;
    rate: number;
    baseTax: number;
}

export const TAX_BRACKETS: Record<FilingStatus, TaxBracket[]> = {
    single: [
        { min: 0, max: 11600, rate: 0.10, baseTax: 0 },
        { min: 11600, max: 47150, rate: 0.12, baseTax: 1160 },
        { min: 47150, max: 100525, rate: 0.22, baseTax: 5426 },
        { min: 100525, max: 191950, rate: 0.24, baseTax: 17168.50 },
        { min: 191950, max: 243725, rate: 0.32, baseTax: 39110.50 },
        { min: 243725, max: 609350, rate: 0.35, baseTax: 55678.50 },
        { min: 609350, max: Infinity, rate: 0.37, baseTax: 183647.25 },
    ],
    married_filing_jointly: [
        { min: 0, max: 23200, rate: 0.10, baseTax: 0 },
        { min: 23200, max: 94300, rate: 0.12, baseTax: 2320 },
        { min: 94300, max: 201050, rate: 0.22, baseTax: 10852 },
        { min: 201050, max: 383900, rate: 0.24, baseTax: 34337 },
        { min: 383900, max: 487450, rate: 0.32, baseTax: 78221 },
        { min: 487450, max: 731200, rate: 0.35, baseTax: 111357 },
        { min: 731200, max: Infinity, rate: 0.37, baseTax: 196669.50 },
    ],
    married_filing_separately: [
        { min: 0, max: 11600, rate: 0.10, baseTax: 0 },
        { min: 11600, max: 47150, rate: 0.12, baseTax: 1160 },
        { min: 47150, max: 100525, rate: 0.22, baseTax: 5426 },
        { min: 100525, max: 191950, rate: 0.24, baseTax: 17168.50 },
        { min: 191950, max: 243725, rate: 0.32, baseTax: 39110.50 },
        { min: 243725, max: 365600, rate: 0.35, baseTax: 55678.50 },
        { min: 365600, max: Infinity, rate: 0.37, baseTax: 98334.75 },
    ],
    head_of_household: [
        { min: 0, max: 16550, rate: 0.10, baseTax: 0 },
        { min: 16550, max: 63100, rate: 0.12, baseTax: 1655 },
        { min: 63100, max: 100500, rate: 0.22, baseTax: 7241 },
        { min: 100500, max: 191950, rate: 0.24, baseTax: 15469 },
        { min: 191950, max: 243700, rate: 0.32, baseTax: 37417 },
        { min: 243700, max: 609350, rate: 0.35, baseTax: 53977 },
        { min: 609350, max: Infinity, rate: 0.37, baseTax: 181954.50 },
    ],
    qualifying_widow: [
        { min: 0, max: 23200, rate: 0.10, baseTax: 0 },
        { min: 23200, max: 94300, rate: 0.12, baseTax: 2320 },
        { min: 94300, max: 201050, rate: 0.22, baseTax: 10852 },
        { min: 201050, max: 383900, rate: 0.24, baseTax: 34337 },
        { min: 383900, max: 487450, rate: 0.32, baseTax: 78221 },
        { min: 487450, max: 731200, rate: 0.35, baseTax: 111357 },
        { min: 731200, max: Infinity, rate: 0.37, baseTax: 196669.50 },
    ],
};

// ============================================================
// Credits
// ============================================================

// Child Tax Credit
export const CHILD_TAX_CREDIT = {
    amountPerChild: 2000,
    refundableMax: 1700, // Additional Child Tax Credit
    ageLimit: 17, // Child must be under 17
    phaseOutStart: {
        single: 200000,
        married_filing_jointly: 400000,
        married_filing_separately: 200000,
        head_of_household: 200000,
        qualifying_widow: 400000,
    } as Record<FilingStatus, number>,
    phaseOutRate: 50, // $50 reduction per $1000 over threshold
};

// Earned Income Tax Credit
export const EITC = {
    maxCredit: {
        0: 632,
        1: 4213,
        2: 6960,
        3: 7830,
    } as Record<number, number>,
    phaseInRate: {
        0: 0.0765,
        1: 0.34,
        2: 0.40,
        3: 0.45,
    } as Record<number, number>,
    phaseOutStart: {
        single: {
            0: 9800,
            1: 22100,
            2: 22100,
            3: 22100,
        },
        married_filing_jointly: {
            0: 17550,
            1: 29650,
            2: 29650,
            3: 29650,
        },
    } as Record<string, Record<number, number>>,
    phaseOutRate: {
        0: 0.0765,
        1: 0.1598,
        2: 0.2106,
        3: 0.2106,
    } as Record<number, number>,
    incomeLimit: {
        single: {
            0: 18591,
            1: 49084,
            2: 55768,
            3: 59899,
        },
        married_filing_jointly: {
            0: 26341,
            1: 56634,
            2: 63318,
            3: 67449,
        },
    } as Record<string, Record<number, number>>,
    investmentIncomeLimit: 11600,
};

// Education Credits
export const EDUCATION_CREDITS = {
    aotc: {
        maxCredit: 2500,
        refundablePercent: 0.40,
        maxRefundable: 1000,
        phaseOutStart: {
            single: 80000,
            married_filing_jointly: 160000,
        },
        phaseOutEnd: {
            single: 90000,
            married_filing_jointly: 180000,
        },
        maxYears: 4,
    },
    llc: {
        maxCredit: 2000,
        creditRate: 0.20,
        maxExpenses: 10000,
        phaseOutStart: {
            single: 80000,
            married_filing_jointly: 160000,
        },
        phaseOutEnd: {
            single: 90000,
            married_filing_jointly: 180000,
        },
    },
};

// ============================================================
// Deduction Limits
// ============================================================

export const DEDUCTION_LIMITS = {
    salt: 10000, // State and Local Tax cap
    saltMarriedSeparate: 5000,
    studentLoanInterest: 2500,
    educatorExpenses: 300,
    hsaFamily: 8550,
    hsaIndividual: 4300,
    hsaCatchUp: 1000, // Age 55+
    iraContribution: 7000,
    iraCatchUp: 1000, // Age 50+
};

// ============================================================
// Social Security
// ============================================================

export const SOCIAL_SECURITY = {
    taxableWageBase: 176100,
    taxRate: 0.062,
    medicareRate: 0.0145,
    additionalMedicareRate: 0.009,
    additionalMedicareThreshold: {
        single: 200000,
        married_filing_jointly: 250000,
        married_filing_separately: 125000,
        head_of_household: 200000,
        qualifying_widow: 200000,
    } as Record<FilingStatus, number>,
};

// ============================================================
// Self-Employment
// ============================================================

export const SELF_EMPLOYMENT = {
    taxRate: 0.153, // 12.4% SS + 2.9% Medicare
    deductiblePortion: 0.5,
    socialSecurityWageBase: 176100,
};

// ============================================================
// Helper Functions
// ============================================================

export function calculateTaxFromBrackets(
    taxableIncome: number,
    filingStatus: FilingStatus
): number {
    const brackets = TAX_BRACKETS[filingStatus];

    for (const bracket of brackets) {
        if (taxableIncome <= bracket.max) {
            return bracket.baseTax + (taxableIncome - bracket.min) * bracket.rate;
        }
    }

    // Should never reach here, but fallback to highest bracket
    const lastBracket = brackets[brackets.length - 1];
    return lastBracket.baseTax + (taxableIncome - lastBracket.min) * lastBracket.rate;
}

export function getStandardDeduction(
    filingStatus: FilingStatus,
    age: number,
    isBlind: boolean,
    spouseAge?: number,
    spouseIsBlind?: boolean
): number {
    let deduction = STANDARD_DEDUCTION[filingStatus];

    const isMarried =
        filingStatus === 'married_filing_jointly' ||
        filingStatus === 'qualifying_widow';

    const additionalAmount = isMarried
        ? ADDITIONAL_STANDARD_DEDUCTION.married
        : ADDITIONAL_STANDARD_DEDUCTION.single_or_hoh;

    // Add for taxpayer age 65+
    if (age >= 65) {
        deduction += additionalAmount;
    }

    // Add for taxpayer blindness
    if (isBlind) {
        deduction += additionalAmount;
    }

    // Add for spouse (if married filing jointly)
    if (filingStatus === 'married_filing_jointly') {
        if (spouseAge && spouseAge >= 65) {
            deduction += additionalAmount;
        }
        if (spouseIsBlind) {
            deduction += additionalAmount;
        }
    }

    return deduction;
}

export function getQualifyingChildrenForEITC(
    dependents: { age: number; monthsLivedWithYou: number; relationship: string }[]
): number {
    return dependents.filter(dep => {
        // Must be under 19 (or under 24 if student)
        const ageQualifies = dep.age < 19;
        // Must have lived with taxpayer for more than half the year
        const residencyQualifies = dep.monthsLivedWithYou > 6;
        // Must be related
        const relationshipQualifies = [
            'child', 'stepchild', 'foster_child', 'sibling',
            'grandchild', 'niece_nephew'
        ].includes(dep.relationship);

        return ageQualifies && residencyQualifies && relationshipQualifies;
    }).length;
}
