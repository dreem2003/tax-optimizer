// Tax Optimization Engine
// Compares scenarios and finds the best tax outcome

import type {
    TaxFacts,
    TaxScenario,
    OptimizationResult,
    MissedOpportunity,
    Recommendation,
    FilingStatus,
} from '@/types/tax';
import { calculateTax } from './engine';

// ============================================================
// Main Optimization Function
// ============================================================

export function optimizeTax(facts: TaxFacts): OptimizationResult {
    const scenarios: TaxScenario[] = [];
    const missedOpportunities: MissedOpportunity[] = [];
    const recommendations: Recommendation[] = [];

    // Scenario 1: Standard Deduction
    const standardScenario = createScenario(
        facts,
        facts.filingStatus,
        'standard',
        'Standard Deduction'
    );
    scenarios.push(standardScenario);

    // Scenario 2: Itemized Deductions (if applicable)
    const hasItemizedDeductions =
        facts.saltPaid > 0 ||
        facts.mortgageInterest > 0 ||
        facts.charitableContributions.length > 0;

    if (hasItemizedDeductions) {
        const itemizedScenario = createScenario(
            facts,
            facts.filingStatus,
            'itemized',
            'Itemized Deductions'
        );
        scenarios.push(itemizedScenario);
    }

    // Scenario 3: Alternative Filing Status (if applicable)
    const alternativeStatuses = getAlternativeFilingStatuses(facts);
    for (const status of alternativeStatuses) {
        const altStandardScenario = createScenario(
            { ...facts, filingStatus: status },
            status,
            'standard',
            `${formatFilingStatus(status)} - Standard`
        );
        scenarios.push(altStandardScenario);

        if (hasItemizedDeductions) {
            const altItemizedScenario = createScenario(
                { ...facts, filingStatus: status },
                status,
                'itemized',
                `${formatFilingStatus(status)} - Itemized`
            );
            scenarios.push(altItemizedScenario);
        }
    }

    // Sort scenarios by refund (highest first)
    scenarios.sort((a, b) => b.estimatedRefund - a.estimatedRefund);

    const bestScenario = scenarios[0];
    const alternativeScenarios = scenarios.slice(1);

    // Calculate savings over baseline (standard deduction, current filing status)
    const baselineScenario = scenarios.find(
        s => s.filingStatus === facts.filingStatus && s.deductionMethod === 'standard'
    );
    const savingsOverBaseline = baselineScenario
        ? bestScenario.estimatedRefund - baselineScenario.estimatedRefund
        : 0;

    // Check for missed opportunities
    checkMissedOpportunities(facts, missedOpportunities);

    // Generate recommendations
    generateRecommendations(facts, bestScenario, recommendations);

    return {
        bestScenario,
        alternativeScenarios,
        savingsOverBaseline,
        missedOpportunities,
        recommendations,
    };
}

// ============================================================
// Scenario Creation
// ============================================================

function createScenario(
    facts: TaxFacts,
    filingStatus: FilingStatus,
    deductionMethod: 'standard' | 'itemized',
    name: string
): TaxScenario {
    // For itemized, we need to ensure the engine uses itemized
    // This is a simplified version - full implementation would pass deduction preference

    const calculation = calculateTax({ ...facts, filingStatus });

    return {
        id: `${filingStatus}-${deductionMethod}`,
        name,
        filingStatus,
        deductionMethod,
        calculation,
        estimatedRefund: calculation.refundOrOwed,
    };
}

// ============================================================
// Filing Status Analysis
// ============================================================

function getAlternativeFilingStatuses(facts: TaxFacts): FilingStatus[] {
    const alternatives: FilingStatus[] = [];
    const currentStatus = facts.filingStatus;

    // Single filer with dependents might qualify for Head of Household
    if (currentStatus === 'single' && facts.dependents.length > 0) {
        alternatives.push('head_of_household');
    }

    // Married couple might benefit from filing separately in some cases
    if (currentStatus === 'married_filing_jointly') {
        alternatives.push('married_filing_separately');
    }

    // Married filing separately might benefit from joint
    if (currentStatus === 'married_filing_separately') {
        alternatives.push('married_filing_jointly');
    }

    return alternatives;
}

// ============================================================
// Missed Opportunities Detection
// ============================================================

function checkMissedOpportunities(
    facts: TaxFacts,
    opportunities: MissedOpportunity[]
): void {
    // Check for HSA contributions if not maxed
    if (facts.hsaContributions < 4300) {
        opportunities.push({
            id: 'hsa-contributions',
            name: 'HSA Contributions',
            potentialSavings: (4300 - facts.hsaContributions) * 0.22, // Estimated at 22% bracket
            reason: 'You may be able to contribute more to your HSA',
            actionRequired: 'Consider contributing up to $4,300 (individual) or $8,550 (family) to your HSA',
        });
    }

    // Check for traditional IRA contributions
    if (facts.traditionalIraContributions < 7000) {
        opportunities.push({
            id: 'ira-contributions',
            name: 'Traditional IRA Contributions',
            potentialSavings: (7000 - facts.traditionalIraContributions) * 0.22,
            reason: 'Traditional IRA contributions reduce your taxable income',
            actionRequired: 'Consider contributing up to $7,000 to a traditional IRA',
        });
    }

    // Check for charitable contributions if itemizing
    const totalItemized =
        facts.saltPaid + facts.mortgageInterest +
        facts.charitableContributions.reduce((sum, c) => sum + c.amount, 0);
    const standardDeduction = facts.filingStatus === 'married_filing_jointly' ? 30000 : 15000;

    if (totalItemized > standardDeduction * 0.8 && totalItemized < standardDeduction) {
        opportunities.push({
            id: 'bunching-strategy',
            name: 'Deduction Bunching Strategy',
            potentialSavings: (standardDeduction - totalItemized) * 0.22,
            reason: 'Your itemized deductions are close to the standard deduction threshold',
            actionRequired: 'Consider "bunching" deductions by prepaying next year\'s charitable contributions',
        });
    }

    // Check for education credits if student or has dependents in college
    if (facts.tuitionPaid > 0 && !facts.hasForm1098T) {
        opportunities.push({
            id: 'education-credits',
            name: 'Education Credits',
            potentialSavings: Math.min(facts.tuitionPaid, 4000) * 0.25,
            reason: 'You may qualify for education credits',
            actionRequired: 'Request Form 1098-T from your educational institution',
        });
    }
}

// ============================================================
// Recommendations Generation
// ============================================================

function generateRecommendations(
    facts: TaxFacts,
    bestScenario: TaxScenario,
    recommendations: Recommendation[]
): void {
    // Deduction method recommendation
    if (bestScenario.deductionMethod === 'itemized') {
        recommendations.push({
            id: 'itemize-deductions',
            title: 'Itemize Your Deductions',
            description: 'Based on your situation, itemizing deductions saves you more than the standard deduction.',
            impact: 'high',
            category: 'Deductions',
        });
    }

    // Filing status recommendation
    if (bestScenario.filingStatus !== facts.filingStatus) {
        recommendations.push({
            id: 'filing-status',
            title: `Consider Filing as ${formatFilingStatus(bestScenario.filingStatus)}`,
            description: 'A different filing status may result in a better tax outcome.',
            impact: 'high',
            category: 'Filing Status',
        });
    }

    // Withholding adjustment
    const calculation = bestScenario.calculation;
    if (calculation.refundOrOwed > 1000) {
        recommendations.push({
            id: 'adjust-withholding',
            title: 'Adjust Your W-4 Withholding',
            description: 'You\'re getting a large refund. Consider adjusting your W-4 to increase your take-home pay.',
            impact: 'medium',
            category: 'Withholding',
        });
    } else if (calculation.refundOrOwed < -500) {
        recommendations.push({
            id: 'increase-withholding',
            title: 'Increase Your Withholding',
            description: 'You may owe taxes. Consider adjusting your W-4 to avoid underpayment penalties.',
            impact: 'medium',
            category: 'Withholding',
        });
    }

    // Retirement savings recommendation
    if (facts.traditionalIraContributions === 0 && facts.w2Income.length > 0) {
        recommendations.push({
            id: 'start-ira',
            title: 'Start Contributing to an IRA',
            description: 'Traditional IRA contributions can reduce your taxable income and save for retirement.',
            impact: 'medium',
            category: 'Retirement',
        });
    }

    // Record keeping recommendation if Schedule C
    if (facts.scheduleC) {
        recommendations.push({
            id: 'business-records',
            title: 'Maintain Detailed Business Records',
            description: 'Keep receipts and records for all business expenses. The IRS may request documentation.',
            impact: 'high',
            category: 'Documentation',
        });
    }
}

// ============================================================
// Helper Functions
// ============================================================

function formatFilingStatus(status: FilingStatus): string {
    const labels: Record<FilingStatus, string> = {
        single: 'Single',
        married_filing_jointly: 'Married Filing Jointly',
        married_filing_separately: 'Married Filing Separately',
        head_of_household: 'Head of Household',
        qualifying_widow: 'Qualifying Surviving Spouse',
    };
    return labels[status];
}

export { formatFilingStatus };
