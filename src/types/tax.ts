// Core tax types for the Tax Optimization Platform
// Tax Year: 2025 (versioned for future years)

export type FilingStatus =
    | 'single'
    | 'married_filing_jointly'
    | 'married_filing_separately'
    | 'head_of_household'
    | 'qualifying_widow';

export type TaxCategory = 'income' | 'adjustment' | 'deduction' | 'credit';

export type AuditRisk = 'low' | 'medium' | 'high';

// ============================================================
// Income Types
// ============================================================

export interface W2Income {
    employerName: string;
    employerEIN?: string;
    wagesTipsOther: number; // Box 1
    federalWithheld: number; // Box 2
    socialSecurityWages?: number; // Box 3
    socialSecurityWithheld?: number; // Box 4
    medicareWages?: number; // Box 5
    medicareWithheld?: number; // Box 6
    stateWages?: number; // Box 16
    stateWithheld?: number; // Box 17
    state?: string;
}

export interface InterestIncome {
    payerName: string;
    amount: number;
    isTaxExempt: boolean;
}

export interface DividendIncome {
    payerName: string;
    ordinaryDividends: number;
    qualifiedDividends: number;
}

export interface ScheduleCIncome {
    businessName: string;
    businessType: string;
    grossReceipts: number;
    costOfGoodsSold: number;
    otherExpenses: BusinessExpense[];
    netProfit: number;
}

export interface BusinessExpense {
    category: string;
    description: string;
    amount: number;
    documentId?: string;
}

// ============================================================
// Dependent Types
// ============================================================

export interface Dependent {
    firstName: string;
    lastName: string;
    ssn?: string; // Optional for privacy during estimation
    relationship: DependentRelationship;
    dateOfBirth: string;
    monthsLivedWithYou: number;
    isStudent: boolean;
    isDisabled: boolean;
    providedMoreThanHalfSupport: boolean;
}

export type DependentRelationship =
    | 'child'
    | 'stepchild'
    | 'foster_child'
    | 'sibling'
    | 'parent'
    | 'grandparent'
    | 'grandchild'
    | 'niece_nephew'
    | 'other';

// ============================================================
// Tax Facts (Main Data Structure)
// ============================================================

export interface TaxFacts {
    taxYear: number;
    filingStatus: FilingStatus;

    // Personal Info
    dateOfBirth: string;
    isBlind: boolean;
    spouseDateOfBirth?: string;
    spouseIsBlind?: boolean;

    // Dependents
    dependents: Dependent[];

    // Income
    w2Income: W2Income[];
    interestIncome: InterestIncome[];
    dividendIncome: DividendIncome[];
    scheduleC?: ScheduleCIncome;
    otherIncome: number;

    // Adjustments to Income
    studentLoanInterest: number;
    hsaContributions: number;
    traditionalIraContributions: number;
    selfEmploymentTaxDeduction: number;
    educatorExpenses: number;

    // Itemized Deductions
    medicalExpenses: number;
    saltPaid: number;
    mortgageInterest: number;
    mortgageInsurance: number;
    charitableContributions: CharitableContribution[];

    // Education
    tuitionPaid: number;
    educationExpenses: number;
    hasForm1098T: boolean;

    // Childcare
    childcareExpenses: number;
    childcareProviderName?: string;
    childcareProviderEIN?: string;

    // State Information
    stateOfResidence?: string;
    monthsInState?: number;

    // Documents
    uploadedDocuments: DocumentRef[];
}

export interface CharitableContribution {
    recipientName: string;
    type: 'cash' | 'property' | 'vehicle';
    amount: number;
    date: string;
    hasReceipt: boolean;
}

export interface DocumentRef {
    id: string;
    type: DocumentType;
    filename: string;
    uploadedAt: string;
    extractedData?: Record<string, unknown>;
    associatedWith?: string; // Which claim this supports
}

export type DocumentType =
    | 'w2'
    | '1099-int'
    | '1099-div'
    | '1099-nec'
    | '1099-misc'
    | '1098-t'
    | '1098'
    | 'receipt'
    | 'other';

// ============================================================
// Calculation Types
// ============================================================

export interface TaxCalculation {
    taxYear: number;
    filingStatus: FilingStatus;

    // Income
    totalWages: number;
    totalInterest: number;
    totalDividends: number;
    scheduleCNetIncome: number;
    grossIncome: number;

    // Adjustments
    totalAdjustments: number;
    adjustedGrossIncome: number;

    // Deductions
    standardDeduction: number;
    itemizedDeduction: number;
    deductionUsed: 'standard' | 'itemized';
    deductionAmount: number;

    // Taxable Income
    taxableIncome: number;

    // Tax
    taxBeforeCredits: number;

    // Credits
    credits: CreditResult[];
    totalCredits: number;

    // Final
    totalTax: number;
    totalWithholding: number;
    estimatedPayments: number;
    refundOrOwed: number; // Positive = refund, Negative = owed

    // Breakdown
    lineItems: TaxLineItem[];

    // Audit Info
    auditRiskItems: AuditRiskItem[];
}

export interface CreditResult {
    creditId: string;
    name: string;
    amount: number;
    isRefundable: boolean;
    explanation: string;
}

export interface TaxLineItem {
    id: string;
    category: TaxCategory;
    name: string;
    amount: number;
    formLine?: string;
    explanation: string;
}

export interface AuditRiskItem {
    area: string;
    riskLevel: AuditRisk;
    reason: string;
    recommendation: string;
}

// ============================================================
// Optimization Types
// ============================================================

export interface TaxScenario {
    id: string;
    name: string;
    filingStatus: FilingStatus;
    deductionMethod: 'standard' | 'itemized';
    calculation: TaxCalculation;
    estimatedRefund: number;
}

export interface OptimizationResult {
    bestScenario: TaxScenario;
    alternativeScenarios: TaxScenario[];
    savingsOverBaseline: number;
    missedOpportunities: MissedOpportunity[];
    recommendations: Recommendation[];
}

export interface MissedOpportunity {
    id: string;
    name: string;
    potentialSavings: number;
    reason: string;
    actionRequired: string;
}

export interface Recommendation {
    id: string;
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    category: string;
}

// ============================================================
// Tax Module Interface
// ============================================================

export interface TaxModule {
    id: string;
    name: string;
    category: TaxCategory;
    taxYear: number;

    // Eligibility check
    isEligible(facts: TaxFacts): boolean;

    // Calculate the value
    calculate(facts: TaxFacts): ModuleResult;

    // Required inputs
    requiredInputs: InputSpec[];

    // Documentation requirements
    requiredDocuments: DocumentSpec[];

    // Audit risk level
    auditRisk: AuditRisk;

    // IRS reference
    irsReference: string;

    // Form lines affected
    formLines: string[];
}

export interface ModuleResult {
    amount: number;
    explanation: string;
    warnings?: string[];
    formData?: Record<string, number | string>;
}

export interface InputSpec {
    id: string;
    label: string;
    type: 'number' | 'string' | 'boolean' | 'date' | 'select';
    required: boolean;
    helpText?: string;
    options?: { value: string; label: string }[];
}

export interface DocumentSpec {
    type: DocumentType;
    required: boolean;
    description: string;
}
