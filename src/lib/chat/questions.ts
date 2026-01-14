// Question Registry - All questions with persona-based branching
// Questions are organized by section and support conditional sub-branching

import type { QuestionNode, FactValue, UserPersona } from '@/types/chat';

// ============================================================
// Question IDs - Central registry of all question identifiers
// ============================================================

export const QUESTION_IDS = {
    // Core questions (everyone)
    FILING_STATUS: 'filing_status',
    DATE_OF_BIRTH: 'date_of_birth',
    STATE_OF_RESIDENCE: 'state_of_residence',
    INCOME_TYPES: 'income_types',
    HAS_DEPENDENTS: 'has_dependents',

    // W-2 Income Branch
    W2_WAGES: 'w2_wages',
    W2_FEDERAL_WITHHOLDING: 'w2_federal_withholding',

    // Self-Employment Branch
    BUSINESS_TYPE: 'business_type',
    BUSINESS_GROSS_INCOME: 'business_gross_income',
    HAS_HOME_OFFICE: 'has_home_office',
    HOME_OFFICE_SQFT: 'home_office_sqft',
    HOME_TOTAL_SQFT: 'home_total_sqft',
    HAS_BUSINESS_VEHICLE: 'has_business_vehicle',
    BUSINESS_MILES: 'business_miles',

    // Student Branch
    IS_ENROLLED_STUDENT: 'is_enrolled_student',
    HAS_1098T: 'has_1098t',
    TUITION_PAID: 'tuition_paid',
    BOOKS_SUPPLIES_PAID: 'books_supplies_paid',
    HAS_STUDENT_LOAN_INTEREST: 'has_student_loan_interest',
    STUDENT_LOAN_INTEREST_AMOUNT: 'student_loan_interest_amount',

    // Family Branch
    NUM_CHILDREN_UNDER_17: 'num_children_under_17',
    HAS_CHILDCARE_EXPENSES: 'has_childcare_expenses',
    CHILDCARE_PROVIDER_NAME: 'childcare_provider_name',
    CHILDCARE_AMOUNT: 'childcare_amount',

    // Homeowner Branch
    OWNS_HOME: 'owns_home',
    HAS_MORTGAGE_INTEREST: 'has_mortgage_interest',
    MORTGAGE_INTEREST_AMOUNT: 'mortgage_interest_amount',
    HAS_PROPERTY_TAXES: 'has_property_taxes',
    PROPERTY_TAXES_AMOUNT: 'property_taxes_amount',

    // Retiree Branch
    RECEIVES_SOCIAL_SECURITY: 'receives_social_security',
    SOCIAL_SECURITY_AMOUNT: 'social_security_amount',
    RECEIVES_PENSION: 'receives_pension',
    PENSION_AMOUNT: 'pension_amount',

    // Investor Branch
    HAS_DIVIDEND_INCOME: 'has_dividend_income',
    DIVIDEND_INCOME_AMOUNT: 'dividend_income_amount',
    ARE_DIVIDENDS_QUALIFIED: 'are_dividends_qualified',
    HAS_CAPITAL_GAINS: 'has_capital_gains',
    CAPITAL_GAINS_AMOUNT: 'capital_gains_amount',
    HAS_CAPITAL_LOSSES: 'has_capital_losses',
    CAPITAL_LOSSES_AMOUNT: 'capital_losses_amount',

    // Veteran Branch
    IS_VETERAN: 'is_veteran',
    RECEIVES_VA_DISABILITY: 'receives_va_disability',
    VA_DISABILITY_AMOUNT: 'va_disability_amount',
    HAS_COMBAT_PAY: 'has_combat_pay',
    COMBAT_PAY_AMOUNT: 'combat_pay_amount',

    // Adjustments
    HAS_HSA_CONTRIBUTIONS: 'has_hsa_contributions',
    HSA_CONTRIBUTION_AMOUNT: 'hsa_contribution_amount',
    HAS_IRA_CONTRIBUTIONS: 'has_ira_contributions',
    IRA_CONTRIBUTION_AMOUNT: 'ira_contribution_amount',

    // Deductions
    DEDUCTION_METHOD: 'deduction_method',
    HAS_CHARITABLE_CONTRIBUTIONS: 'has_charitable_contributions',
    CHARITABLE_CASH_AMOUNT: 'charitable_cash_amount',
    CHARITABLE_NONCASH_AMOUNT: 'charitable_noncash_amount',

    // Persona Exhaustion
    ADDITIONAL_SITUATIONS: 'additional_situations',

    // Review
    REVIEW_COMPLETE: 'review_complete',
} as const;

// ============================================================
// Question Definitions
// ============================================================

export function getFilingStatusQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.FILING_STATUS,
        type: 'single_choice',
        question: "What's your filing status for 2025?",
        helpText: 'Your filing status affects your tax brackets and standard deduction amount.',
        factId: 'filingStatus',
        options: [
            { value: 'single', label: 'Single', description: 'Unmarried or legally separated' },
            { value: 'married_filing_jointly', label: 'Married Filing Jointly', description: 'Married and filing a combined return' },
            { value: 'married_filing_separately', label: 'Married Filing Separately', description: 'Married but filing individual returns' },
            { value: 'head_of_household', label: 'Head of Household', description: 'Unmarried with a qualifying dependent' },
            { value: 'qualifying_widow', label: 'Qualifying Surviving Spouse', description: 'Spouse passed away in previous 2 years' },
        ],
        getNextNode: () => QUESTION_IDS.DATE_OF_BIRTH,
    };
}

export function getDateOfBirthQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.DATE_OF_BIRTH,
        type: 'date',
        question: "What is your date of birth?",
        helpText: 'This helps determine if you qualify for additional deductions (age 65+).',
        factId: 'dateOfBirth',
        getNextNode: () => QUESTION_IDS.STATE_OF_RESIDENCE,
    };
}

export function getStateOfResidenceQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.STATE_OF_RESIDENCE,
        type: 'single_choice',
        question: "What state do you live in?",
        helpText: 'This helps us understand your state tax situation.',
        factId: 'stateOfResidence',
        options: [
            { value: 'AL', label: 'Alabama' }, { value: 'AK', label: 'Alaska' },
            { value: 'AZ', label: 'Arizona' }, { value: 'AR', label: 'Arkansas' },
            { value: 'CA', label: 'California' }, { value: 'CO', label: 'Colorado' },
            { value: 'CT', label: 'Connecticut' }, { value: 'DE', label: 'Delaware' },
            { value: 'FL', label: 'Florida' }, { value: 'GA', label: 'Georgia' },
            { value: 'HI', label: 'Hawaii' }, { value: 'ID', label: 'Idaho' },
            { value: 'IL', label: 'Illinois' }, { value: 'IN', label: 'Indiana' },
            { value: 'IA', label: 'Iowa' }, { value: 'KS', label: 'Kansas' },
            { value: 'KY', label: 'Kentucky' }, { value: 'LA', label: 'Louisiana' },
            { value: 'ME', label: 'Maine' }, { value: 'MD', label: 'Maryland' },
            { value: 'MA', label: 'Massachusetts' }, { value: 'MI', label: 'Michigan' },
            { value: 'MN', label: 'Minnesota' }, { value: 'MS', label: 'Mississippi' },
            { value: 'MO', label: 'Missouri' }, { value: 'MT', label: 'Montana' },
            { value: 'NE', label: 'Nebraska' }, { value: 'NV', label: 'Nevada' },
            { value: 'NH', label: 'New Hampshire' }, { value: 'NJ', label: 'New Jersey' },
            { value: 'NM', label: 'New Mexico' }, { value: 'NY', label: 'New York' },
            { value: 'NC', label: 'North Carolina' }, { value: 'ND', label: 'North Dakota' },
            { value: 'OH', label: 'Ohio' }, { value: 'OK', label: 'Oklahoma' },
            { value: 'OR', label: 'Oregon' }, { value: 'PA', label: 'Pennsylvania' },
            { value: 'RI', label: 'Rhode Island' }, { value: 'SC', label: 'South Carolina' },
            { value: 'SD', label: 'South Dakota' }, { value: 'TN', label: 'Tennessee' },
            { value: 'TX', label: 'Texas' }, { value: 'UT', label: 'Utah' },
            { value: 'VT', label: 'Vermont' }, { value: 'VA', label: 'Virginia' },
            { value: 'WA', label: 'Washington' }, { value: 'WV', label: 'West Virginia' },
            { value: 'WI', label: 'Wisconsin' }, { value: 'WY', label: 'Wyoming' },
            { value: 'DC', label: 'District of Columbia' },
        ],
        getNextNode: () => QUESTION_IDS.INCOME_TYPES,
    };
}

export function getIncomeTypesQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.INCOME_TYPES,
        type: 'multiple_choice',
        question: "What types of income did you receive in 2025?",
        helpText: 'Select all that apply. This helps us ask the right follow-up questions.',
        factId: 'incomeTypes',
        options: [
            { value: 'w2', label: 'W-2 Wages', description: 'Employment income from an employer' },
            { value: 'self_employed', label: 'Self-Employment / 1099', description: 'Freelance, gig work, or business income' },
            { value: 'interest', label: 'Interest Income', description: 'Bank accounts, CDs, bonds' },
            { value: 'dividends', label: 'Dividends', description: 'Stock dividends' },
            { value: 'retirement', label: 'Retirement Income', description: 'Pension, IRA distributions, Social Security' },
            { value: 'rental', label: 'Rental Income', description: 'Income from rental property' },
            { value: 'other', label: 'Other Income', description: 'Gambling, prizes, etc.' },
        ],
        getNextNode: () => QUESTION_IDS.HAS_DEPENDENTS,
    };
}

export function getHasDependentsQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_DEPENDENTS,
        type: 'yes_no',
        question: "Do you have any dependents?",
        helpText: 'Dependents include children and qualifying relatives who may qualify you for valuable tax credits.',
        factId: 'hasDependents',
        getNextNode: () => null, // Flow engine determines next based on detected personas
    };
}

// ============================================================
// W-2 Income Branch
// ============================================================

export function getW2WagesQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.W2_WAGES,
        type: 'currency',
        question: "What were your total W-2 wages for 2025?",
        helpText: 'This is Box 1 on your W-2. Add up all W-2s if you had multiple jobs.',
        factId: 'totalW2Wages',
        getNextNode: () => QUESTION_IDS.W2_FEDERAL_WITHHOLDING,
    };
}

export function getW2WithholdingQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.W2_FEDERAL_WITHHOLDING,
        type: 'currency',
        question: "How much federal income tax was withheld?",
        helpText: 'This is Box 2 on your W-2. Add up all W-2s if you had multiple.',
        factId: 'federalWithholding',
        getNextNode: () => null, // Continue to next branch
    };
}

// ============================================================
// Self-Employment Branch
// ============================================================

export function getBusinessTypeQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.BUSINESS_TYPE,
        type: 'single_choice',
        question: "What type of business do you have?",
        helpText: 'This determines how your business income is reported.',
        factId: 'businessType',
        options: [
            { value: 'sole_proprietorship', label: 'Sole Proprietorship', description: 'You operate as an individual' },
            { value: 'single_member_llc', label: 'Single-Member LLC', description: 'LLC with one owner' },
            { value: 'partnership', label: 'Partnership', description: 'Business with multiple owners' },
            { value: 'independent_contractor', label: 'Independent Contractor', description: 'Freelance or gig work' },
        ],
        getNextNode: () => QUESTION_IDS.BUSINESS_GROSS_INCOME,
    };
}

export function getBusinessGrossIncomeQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.BUSINESS_GROSS_INCOME,
        type: 'currency',
        question: "What was your gross business income in 2025?",
        helpText: 'Total income before expenses. Include all 1099-NEC and 1099-K forms.',
        factId: 'businessGrossIncome',
        getNextNode: () => QUESTION_IDS.HAS_HOME_OFFICE,
    };
}

export function getHasHomeOfficeQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_HOME_OFFICE,
        type: 'yes_no',
        question: "Did you work from home for your business?",
        helpText: 'You may qualify for the home office deduction if you use part of your home exclusively for business.',
        factId: 'hasHomeOffice',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.HOME_OFFICE_SQFT : QUESTION_IDS.HAS_BUSINESS_VEHICLE,
    };
}

export function getHomeOfficeSqftQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HOME_OFFICE_SQFT,
        type: 'number',
        question: "What is the square footage of your home office?",
        helpText: 'The area used exclusively for business.',
        factId: 'homeOfficeSqft',
        getNextNode: () => QUESTION_IDS.HOME_TOTAL_SQFT,
    };
}

export function getHomeTotalSqftQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HOME_TOTAL_SQFT,
        type: 'number',
        question: "What is the total square footage of your home?",
        helpText: 'This is used to calculate the business use percentage.',
        factId: 'homeTotalSqft',
        getNextNode: () => QUESTION_IDS.HAS_BUSINESS_VEHICLE,
    };
}

export function getHasBusinessVehicleQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_BUSINESS_VEHICLE,
        type: 'yes_no',
        question: "Did you use a vehicle for business purposes?",
        helpText: 'You may be able to deduct mileage or vehicle expenses.',
        factId: 'hasBusinessVehicle',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.BUSINESS_MILES : null,
    };
}

export function getBusinessMilesQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.BUSINESS_MILES,
        type: 'number',
        question: "How many miles did you drive for business in 2025?",
        helpText: 'Do not include commuting miles. The 2025 rate is approximately $0.70/mile.',
        factId: 'businessMiles',
        getNextNode: () => null,
    };
}

// ============================================================
// Student Branch
// ============================================================

export function getIsEnrolledStudentQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.IS_ENROLLED_STUDENT,
        type: 'yes_no',
        question: "Were you enrolled in college or university in 2025?",
        helpText: 'You may qualify for education credits like the American Opportunity Credit.',
        factId: 'isEnrolledStudent',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.HAS_1098T : QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST,
    };
}

export function getHas1098TQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_1098T,
        type: 'yes_no',
        question: "Did you receive Form 1098-T from your school?",
        helpText: 'This form reports tuition paid and is required for education credits.',
        factId: 'has1098T',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.TUITION_PAID : QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST,
    };
}

export function getTuitionPaidQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.TUITION_PAID,
        type: 'currency',
        question: "How much did you pay for tuition and required fees?",
        helpText: 'This should match Box 1 on your 1098-T (or your actual payments).',
        factId: 'tuitionPaid',
        getNextNode: () => QUESTION_IDS.BOOKS_SUPPLIES_PAID,
    };
}

export function getBooksSuppliesPaidQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.BOOKS_SUPPLIES_PAID,
        type: 'currency',
        question: "How much did you spend on required course materials?",
        helpText: 'Include textbooks, supplies, and equipment required for courses.',
        factId: 'booksSuppliesPaid',
        getNextNode: () => QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST,
    };
}

export function getHasStudentLoanInterestQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST,
        type: 'yes_no',
        question: "Did you pay student loan interest in 2025?",
        helpText: 'You may deduct up to $2,500 in student loan interest paid.',
        factId: 'hasStudentLoanInterest',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.STUDENT_LOAN_INTEREST_AMOUNT : null,
    };
}

export function getStudentLoanInterestAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.STUDENT_LOAN_INTEREST_AMOUNT,
        type: 'currency',
        question: "How much student loan interest did you pay?",
        helpText: 'Check Form 1098-E from your lender. Maximum deduction is $2,500.',
        factId: 'studentLoanInterest',
        getNextNode: () => null,
    };
}

// ============================================================
// Family Branch
// ============================================================

export function getNumChildrenUnder17Question(): QuestionNode {
    return {
        id: QUESTION_IDS.NUM_CHILDREN_UNDER_17,
        type: 'number',
        question: "How many children under 17 lived with you in 2025?",
        helpText: 'Each qualifying child may be worth up to $2,000 in Child Tax Credit.',
        factId: 'numChildrenUnder17',
        getNextNode: () => QUESTION_IDS.HAS_CHILDCARE_EXPENSES,
    };
}

export function getHasChildcareExpensesQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_CHILDCARE_EXPENSES,
        type: 'yes_no',
        question: "Did you pay for childcare so you could work or look for work?",
        helpText: 'You may qualify for the Child and Dependent Care Credit.',
        factId: 'hasChildcareExpenses',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.CHILDCARE_AMOUNT : null,
    };
}

export function getChildcareAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.CHILDCARE_AMOUNT,
        type: 'currency',
        question: "How much did you pay for childcare in 2025?",
        helpText: 'Include daycare, babysitters, summer camps, and before/after school programs.',
        factId: 'childcareAmount',
        getNextNode: () => null,
    };
}

// ============================================================
// Homeowner Branch
// ============================================================

export function getOwnsHomeQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.OWNS_HOME,
        type: 'yes_no',
        question: "Do you own your home?",
        helpText: 'Homeowners may qualify for deductions like mortgage interest and property taxes.',
        factId: 'ownsHome',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.HAS_MORTGAGE_INTEREST : null,
    };
}

export function getHasMortgageInterestQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_MORTGAGE_INTEREST,
        type: 'yes_no',
        question: "Did you pay mortgage interest in 2025?",
        helpText: 'Check Form 1098 from your lender.',
        factId: 'hasMortgageInterest',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.MORTGAGE_INTEREST_AMOUNT : QUESTION_IDS.HAS_PROPERTY_TAXES,
    };
}

export function getMortgageInterestAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.MORTGAGE_INTEREST_AMOUNT,
        type: 'currency',
        question: "How much mortgage interest did you pay?",
        helpText: 'This is Box 1 on your Form 1098.',
        factId: 'mortgageInterest',
        getNextNode: () => QUESTION_IDS.HAS_PROPERTY_TAXES,
    };
}

export function getHasPropertyTaxesQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_PROPERTY_TAXES,
        type: 'yes_no',
        question: "Did you pay property taxes in 2025?",
        helpText: 'This may be deductible as part of the SALT deduction.',
        factId: 'hasPropertyTaxes',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.PROPERTY_TAXES_AMOUNT : null,
    };
}

export function getPropertyTaxesAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.PROPERTY_TAXES_AMOUNT,
        type: 'currency',
        question: "How much did you pay in property taxes?",
        helpText: 'Combined with state income tax, SALT deductions are capped at $10,000.',
        factId: 'propertyTaxes',
        getNextNode: () => null,
    };
}

// ============================================================
// Adjustments Branch (HSA, IRA)
// ============================================================

export function getHasHsaContributionsQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_HSA_CONTRIBUTIONS,
        type: 'yes_no',
        question: "Did you contribute to a Health Savings Account (HSA)?",
        helpText: 'HSA contributions are tax-deductible if made outside of payroll.',
        factId: 'hasHsaContributions',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.HSA_CONTRIBUTION_AMOUNT : QUESTION_IDS.HAS_IRA_CONTRIBUTIONS,
    };
}

export function getHsaContributionAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HSA_CONTRIBUTION_AMOUNT,
        type: 'currency',
        question: "How much did you contribute to your HSA?",
        helpText: '2025 limits: $4,300 individual, $8,550 family (plus $1,000 if 55+).',
        factId: 'hsaContributions',
        getNextNode: () => QUESTION_IDS.HAS_IRA_CONTRIBUTIONS,
    };
}

export function getHasIraContributionsQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_IRA_CONTRIBUTIONS,
        type: 'yes_no',
        question: "Did you contribute to a Traditional IRA?",
        helpText: 'Traditional IRA contributions may be tax-deductible.',
        factId: 'hasIraContributions',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.IRA_CONTRIBUTION_AMOUNT : null,
    };
}

export function getIraContributionAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.IRA_CONTRIBUTION_AMOUNT,
        type: 'currency',
        question: "How much did you contribute to your Traditional IRA?",
        helpText: '2025 limit: $7,000 (plus $1,000 if 50+). Deductibility depends on income.',
        factId: 'iraContributions',
        getNextNode: () => null,
    };
}

// ============================================================
// Investor Branch
// ============================================================

export function getHasDividendIncomeQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_DIVIDEND_INCOME,
        type: 'yes_no',
        question: "Did you receive dividend income in 2025?",
        helpText: 'Check your 1099-DIV forms from brokerages.',
        factId: 'hasDividendIncome',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.DIVIDEND_INCOME_AMOUNT : QUESTION_IDS.HAS_CAPITAL_GAINS,
    };
}

export function getDividendIncomeAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.DIVIDEND_INCOME_AMOUNT,
        type: 'currency',
        question: "What was your total dividend income?",
        helpText: 'Box 1a on your 1099-DIV (total ordinary dividends).',
        factId: 'dividendIncomeAmount',
        getNextNode: () => QUESTION_IDS.ARE_DIVIDENDS_QUALIFIED,
    };
}

export function getAreDividendsQualifiedQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.ARE_DIVIDENDS_QUALIFIED,
        type: 'yes_no',
        question: "Were any of your dividends qualified dividends?",
        helpText: 'Qualified dividends (Box 1b) are taxed at lower capital gains rates.',
        factId: 'areDividendsQualified',
        getNextNode: () => QUESTION_IDS.HAS_CAPITAL_GAINS,
    };
}

export function getHasCapitalGainsQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_CAPITAL_GAINS,
        type: 'yes_no',
        question: "Did you sell any investments at a profit in 2025?",
        helpText: 'Stocks, bonds, mutual funds, crypto, or other capital assets.',
        factId: 'hasCapitalGains',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.CAPITAL_GAINS_AMOUNT : QUESTION_IDS.HAS_CAPITAL_LOSSES,
    };
}

export function getCapitalGainsAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.CAPITAL_GAINS_AMOUNT,
        type: 'currency',
        question: "What was your total capital gains amount?",
        helpText: 'Net gain from selling investments. Check 1099-B from your broker.',
        factId: 'capitalGainsAmount',
        getNextNode: () => QUESTION_IDS.HAS_CAPITAL_LOSSES,
    };
}

export function getHasCapitalLossesQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_CAPITAL_LOSSES,
        type: 'yes_no',
        question: "Did you sell any investments at a loss in 2025?",
        helpText: 'Capital losses can offset gains and up to $3,000 of ordinary income.',
        factId: 'hasCapitalLosses',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.CAPITAL_LOSSES_AMOUNT : null,
    };
}

export function getCapitalLossesAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.CAPITAL_LOSSES_AMOUNT,
        type: 'currency',
        question: "What was your total capital losses amount?",
        helpText: 'Losses can offset gains. Unused losses carry forward to future years.',
        factId: 'capitalLossesAmount',
        getNextNode: () => null,
    };
}

// ============================================================
// Veteran Branch
// ============================================================

export function getIsVeteranQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.IS_VETERAN,
        type: 'yes_no',
        question: "Are you a military veteran or currently serving?",
        helpText: 'Veterans and active-duty service members may qualify for special tax benefits.',
        factId: 'isVeteran',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.RECEIVES_VA_DISABILITY : null,
    };
}

export function getReceivesVaDisabilityQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.RECEIVES_VA_DISABILITY,
        type: 'yes_no',
        question: "Do you receive VA disability compensation?",
        helpText: 'VA disability payments are generally tax-free.',
        factId: 'receivesVaDisability',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.VA_DISABILITY_AMOUNT : QUESTION_IDS.HAS_COMBAT_PAY,
    };
}

export function getVaDisabilityAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.VA_DISABILITY_AMOUNT,
        type: 'currency',
        question: "What was your total VA disability compensation for 2025?",
        helpText: 'This amount is excluded from taxable income.',
        factId: 'vaDisabilityAmount',
        getNextNode: () => QUESTION_IDS.HAS_COMBAT_PAY,
    };
}

export function getHasCombatPayQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.HAS_COMBAT_PAY,
        type: 'yes_no',
        question: "Did you receive combat pay in 2025?",
        helpText: 'Combat pay is tax-free but can be included in earned income for EITC.',
        factId: 'hasCombatPay',
        getNextNode: (answer) => answer === true ? QUESTION_IDS.COMBAT_PAY_AMOUNT : null,
    };
}

export function getCombatPayAmountQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.COMBAT_PAY_AMOUNT,
        type: 'currency',
        question: "How much combat pay did you receive?",
        helpText: 'You can elect to include this in earned income for EITC calculation.',
        factId: 'combatPayAmount',
        getNextNode: () => null,
    };
}

// ============================================================
// Persona Exhaustion Selector
// ============================================================

export function getAdditionalSituationsQuestion(): QuestionNode {
    return {
        id: QUESTION_IDS.ADDITIONAL_SITUATIONS,
        type: 'multiple_choice',
        question: "Do any of these situations apply to you?",
        helpText: 'Select any that apply to explore additional tax savings opportunities.',
        factId: 'additionalSituations',
        options: [
            { value: 'education_expenses', label: 'I paid for higher education', description: 'Tuition, books, or student loans' },
            { value: 'charitable', label: 'I made charitable donations', description: 'Cash or property donations' },
            { value: 'medical_expenses', label: 'I had significant medical expenses', description: 'Out-of-pocket costs over 7.5% of income' },
            { value: 'home_purchase', label: 'I bought or sold a home', description: 'First-time buyer or sale of home' },
            { value: 'military', label: 'I served in the military', description: 'Active duty, reserves, or veteran' },
            { value: 'rental_property', label: 'I own rental property', description: 'Income from renting property' },
            { value: 'none', label: 'None of these apply', description: '' },
        ],
        getNextNode: () => QUESTION_IDS.REVIEW_COMPLETE,
    };
}

// ============================================================
// Question Registry - Maps IDs to question functions
// ============================================================

export const QUESTION_REGISTRY: Record<string, () => QuestionNode> = {
    [QUESTION_IDS.FILING_STATUS]: getFilingStatusQuestion,
    [QUESTION_IDS.DATE_OF_BIRTH]: getDateOfBirthQuestion,
    [QUESTION_IDS.STATE_OF_RESIDENCE]: getStateOfResidenceQuestion,
    [QUESTION_IDS.INCOME_TYPES]: getIncomeTypesQuestion,
    [QUESTION_IDS.HAS_DEPENDENTS]: getHasDependentsQuestion,

    // W-2 Branch
    [QUESTION_IDS.W2_WAGES]: getW2WagesQuestion,
    [QUESTION_IDS.W2_FEDERAL_WITHHOLDING]: getW2WithholdingQuestion,

    // Self-Employment Branch
    [QUESTION_IDS.BUSINESS_TYPE]: getBusinessTypeQuestion,
    [QUESTION_IDS.BUSINESS_GROSS_INCOME]: getBusinessGrossIncomeQuestion,
    [QUESTION_IDS.HAS_HOME_OFFICE]: getHasHomeOfficeQuestion,
    [QUESTION_IDS.HOME_OFFICE_SQFT]: getHomeOfficeSqftQuestion,
    [QUESTION_IDS.HOME_TOTAL_SQFT]: getHomeTotalSqftQuestion,
    [QUESTION_IDS.HAS_BUSINESS_VEHICLE]: getHasBusinessVehicleQuestion,
    [QUESTION_IDS.BUSINESS_MILES]: getBusinessMilesQuestion,

    // Student Branch
    [QUESTION_IDS.IS_ENROLLED_STUDENT]: getIsEnrolledStudentQuestion,
    [QUESTION_IDS.HAS_1098T]: getHas1098TQuestion,
    [QUESTION_IDS.TUITION_PAID]: getTuitionPaidQuestion,
    [QUESTION_IDS.BOOKS_SUPPLIES_PAID]: getBooksSuppliesPaidQuestion,
    [QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST]: getHasStudentLoanInterestQuestion,
    [QUESTION_IDS.STUDENT_LOAN_INTEREST_AMOUNT]: getStudentLoanInterestAmountQuestion,

    // Family Branch
    [QUESTION_IDS.NUM_CHILDREN_UNDER_17]: getNumChildrenUnder17Question,
    [QUESTION_IDS.HAS_CHILDCARE_EXPENSES]: getHasChildcareExpensesQuestion,
    [QUESTION_IDS.CHILDCARE_AMOUNT]: getChildcareAmountQuestion,

    // Homeowner Branch
    [QUESTION_IDS.OWNS_HOME]: getOwnsHomeQuestion,
    [QUESTION_IDS.HAS_MORTGAGE_INTEREST]: getHasMortgageInterestQuestion,
    [QUESTION_IDS.MORTGAGE_INTEREST_AMOUNT]: getMortgageInterestAmountQuestion,
    [QUESTION_IDS.HAS_PROPERTY_TAXES]: getHasPropertyTaxesQuestion,
    [QUESTION_IDS.PROPERTY_TAXES_AMOUNT]: getPropertyTaxesAmountQuestion,

    // Adjustments
    [QUESTION_IDS.HAS_HSA_CONTRIBUTIONS]: getHasHsaContributionsQuestion,
    [QUESTION_IDS.HSA_CONTRIBUTION_AMOUNT]: getHsaContributionAmountQuestion,
    [QUESTION_IDS.HAS_IRA_CONTRIBUTIONS]: getHasIraContributionsQuestion,
    [QUESTION_IDS.IRA_CONTRIBUTION_AMOUNT]: getIraContributionAmountQuestion,

    // Investor Branch
    [QUESTION_IDS.HAS_DIVIDEND_INCOME]: getHasDividendIncomeQuestion,
    [QUESTION_IDS.DIVIDEND_INCOME_AMOUNT]: getDividendIncomeAmountQuestion,
    [QUESTION_IDS.ARE_DIVIDENDS_QUALIFIED]: getAreDividendsQualifiedQuestion,
    [QUESTION_IDS.HAS_CAPITAL_GAINS]: getHasCapitalGainsQuestion,
    [QUESTION_IDS.CAPITAL_GAINS_AMOUNT]: getCapitalGainsAmountQuestion,
    [QUESTION_IDS.HAS_CAPITAL_LOSSES]: getHasCapitalLossesQuestion,
    [QUESTION_IDS.CAPITAL_LOSSES_AMOUNT]: getCapitalLossesAmountQuestion,

    // Veteran Branch
    [QUESTION_IDS.IS_VETERAN]: getIsVeteranQuestion,
    [QUESTION_IDS.RECEIVES_VA_DISABILITY]: getReceivesVaDisabilityQuestion,
    [QUESTION_IDS.VA_DISABILITY_AMOUNT]: getVaDisabilityAmountQuestion,
    [QUESTION_IDS.HAS_COMBAT_PAY]: getHasCombatPayQuestion,
    [QUESTION_IDS.COMBAT_PAY_AMOUNT]: getCombatPayAmountQuestion,

    // Persona Exhaustion
    [QUESTION_IDS.ADDITIONAL_SITUATIONS]: getAdditionalSituationsQuestion,
};

// ============================================================
// Persona Detection
// ============================================================

export function detectPersonas(facts: Record<string, FactValue>): UserPersona[] {
    const personas: UserPersona[] = [];

    // W-2 Employee
    const incomeTypes = facts.incomeTypes as string[] || [];
    if (incomeTypes.includes('w2')) {
        personas.push('w2_employee');
    }

    // Self-Employed
    if (incomeTypes.includes('self_employed')) {
        personas.push('self_employed');
    }

    // Student - Age under 26 or enrolled
    const dob = facts.dateOfBirth as string;
    if (dob) {
        const age = calculateAge(dob);
        if (age < 26) {
            personas.push('student');
        }
    }
    if (facts.isEnrolledStudent === true) {
        if (!personas.includes('student')) {
            personas.push('student');
        }
    }

    // Family with Dependents
    if (facts.hasDependents === true) {
        personas.push('family_with_dependents');
    }

    // Retiree - Age 65+
    if (dob) {
        const age = calculateAge(dob);
        if (age >= 65) {
            personas.push('retiree');
        }
    }
    if (incomeTypes.includes('retirement')) {
        if (!personas.includes('retiree')) {
            personas.push('retiree');
        }
    }

    // Investor - has dividend or interest income
    if (incomeTypes.includes('dividends') || incomeTypes.includes('interest')) {
        personas.push('investor');
    }

    // Veteran - detected via additional situations or explicit question
    const additionalSituations = facts.additionalSituations as string[] || [];
    if (facts.isVeteran === true || additionalSituations.includes('military')) {
        personas.push('veteran');
    }

    // Student - can also be triggered via additional situations
    if (additionalSituations.includes('education_expenses')) {
        if (!personas.includes('student')) {
            personas.push('student');
        }
    }

    return personas;
}

function calculateAge(dateOfBirth: string): number {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}
