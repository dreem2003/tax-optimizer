// Flow Engine - Orchestrates the question flow based on collected facts and personas

import type { QuestionNode, FactValue, UserPersona } from '@/types/chat';
import {
    QUESTION_IDS,
    QUESTION_REGISTRY,
    detectPersonas,
    getFilingStatusQuestion
} from './questions';

// ============================================================
// Flow Engine Types
// ============================================================

interface FlowState {
    collectedFacts: Record<string, FactValue>;
    detectedPersonas: UserPersona[];
    completedBranches: string[];
    currentBranch: string | null;
}

// ============================================================
// Question Flow Definition
// ============================================================

// Core questions everyone must answer
const CORE_QUESTION_SEQUENCE = [
    QUESTION_IDS.FILING_STATUS,
    QUESTION_IDS.DATE_OF_BIRTH,
    QUESTION_IDS.STATE_OF_RESIDENCE,
    QUESTION_IDS.INCOME_TYPES,
    QUESTION_IDS.HAS_DEPENDENTS,
];

// Persona-specific branches
const PERSONA_BRANCHES: Record<string, string[]> = {
    // W-2 Employee branch
    'w2_employee': [
        QUESTION_IDS.W2_WAGES,
        QUESTION_IDS.W2_FEDERAL_WITHHOLDING,
    ],

    // Self-employed branch (with conditional sub-questions)
    'self_employed': [
        QUESTION_IDS.BUSINESS_TYPE,
        QUESTION_IDS.BUSINESS_GROSS_INCOME,
        QUESTION_IDS.HAS_HOME_OFFICE,
        // HOME_OFFICE_SQFT and HOME_TOTAL_SQFT are conditional
        QUESTION_IDS.HAS_BUSINESS_VEHICLE,
        // BUSINESS_MILES is conditional
    ],

    // Student branch (with conditional sub-questions)
    'student': [
        QUESTION_IDS.IS_ENROLLED_STUDENT,
        // HAS_1098T, TUITION_PAID, BOOKS_SUPPLIES_PAID are conditional
        QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST,
        // STUDENT_LOAN_INTEREST_AMOUNT is conditional
    ],

    // Family branch (with conditional sub-questions)
    'family_with_dependents': [
        QUESTION_IDS.NUM_CHILDREN_UNDER_17,
        QUESTION_IDS.HAS_CHILDCARE_EXPENSES,
        // CHILDCARE_AMOUNT is conditional
    ],

    // Retiree branch - questions about retirement income
    'retiree': [
        QUESTION_IDS.RECEIVES_SOCIAL_SECURITY,
        // SOCIAL_SECURITY_AMOUNT is conditional
        QUESTION_IDS.RECEIVES_PENSION,
        // PENSION_AMOUNT is conditional
    ],

    // Investor branch - dividends and capital gains
    'investor': [
        QUESTION_IDS.HAS_DIVIDEND_INCOME,
        // DIVIDEND_INCOME_AMOUNT, ARE_DIVIDENDS_QUALIFIED are conditional
        QUESTION_IDS.HAS_CAPITAL_GAINS,
        // CAPITAL_GAINS_AMOUNT is conditional
        QUESTION_IDS.HAS_CAPITAL_LOSSES,
        // CAPITAL_LOSSES_AMOUNT is conditional
    ],

    // Veteran branch - military benefits
    'veteran': [
        QUESTION_IDS.IS_VETERAN,
        // RECEIVES_VA_DISABILITY, VA_DISABILITY_AMOUNT are conditional
        // HAS_COMBAT_PAY, COMBAT_PAY_AMOUNT are conditional
    ],
};

// Adjustments branch (common questions based on situation)
const ADJUSTMENTS_SEQUENCE = [
    QUESTION_IDS.HAS_HSA_CONTRIBUTIONS,
    // HSA_CONTRIBUTION_AMOUNT is conditional
    QUESTION_IDS.HAS_IRA_CONTRIBUTIONS,
    // IRA_CONTRIBUTION_AMOUNT is conditional
];

// Homeowner branch
const HOMEOWNER_SEQUENCE = [
    QUESTION_IDS.OWNS_HOME,
    // Remaining questions are conditional on owning home
];

// ============================================================
// Flow Engine Functions
// ============================================================

/**
 * Get the next question based on current state
 * Returns null if all questions are complete
 */
export function getNextQuestion(
    collectedFacts: Record<string, FactValue>,
    answeredQuestionIds: Set<string> = new Set()
): QuestionNode | null {
    // Detect personas based on current facts
    const personas = detectPersonas(collectedFacts);

    // Phase 1: Core questions
    const coreQuestion = getNextFromSequence(
        CORE_QUESTION_SEQUENCE,
        collectedFacts,
        answeredQuestionIds
    );
    if (coreQuestion) return coreQuestion;

    // Phase 2: Persona-specific branches
    // W-2 Employee
    if (hasIncomeType(collectedFacts, 'w2')) {
        const w2Question = getNextFromSequence(
            PERSONA_BRANCHES['w2_employee'],
            collectedFacts,
            answeredQuestionIds
        );
        if (w2Question) return w2Question;
    }

    // Self-employed
    if (hasIncomeType(collectedFacts, 'self_employed')) {
        const seQuestion = getNextSelfEmployedQuestion(collectedFacts, answeredQuestionIds);
        if (seQuestion) return seQuestion;
    }

    // Student (age < 26 or income type suggests student)
    if (personas.includes('student') || isYoungAdult(collectedFacts)) {
        const studentQuestion = getNextStudentQuestion(collectedFacts, answeredQuestionIds);
        if (studentQuestion) return studentQuestion;
    }

    // Family with dependents
    if (collectedFacts.hasDependents === true) {
        const familyQuestion = getNextFamilyQuestion(collectedFacts, answeredQuestionIds);
        if (familyQuestion) return familyQuestion;
    }

    // Retiree
    if (personas.includes('retiree') || hasIncomeType(collectedFacts, 'retirement')) {
        const retireeQuestion = getNextRetireeQuestion(collectedFacts, answeredQuestionIds);
        if (retireeQuestion) return retireeQuestion;
    }

    // Investor
    if (personas.includes('investor') || hasIncomeType(collectedFacts, 'dividends') || hasIncomeType(collectedFacts, 'interest')) {
        const investorQuestion = getNextInvestorQuestion(collectedFacts, answeredQuestionIds);
        if (investorQuestion) return investorQuestion;
    }

    // Veteran (triggered via additional situations or explicit check)
    if (personas.includes('veteran') || collectedFacts.isVeteran === true) {
        const veteranQuestion = getNextVeteranQuestion(collectedFacts, answeredQuestionIds);
        if (veteranQuestion) return veteranQuestion;
    }

    // Phase 3: Common adjustments (HSA, IRA)
    const adjustmentQuestion = getNextAdjustmentQuestion(collectedFacts, answeredQuestionIds);
    if (adjustmentQuestion) return adjustmentQuestion;

    // Phase 4: Homeowner questions (if not already asked via persona)
    if (collectedFacts.ownsHome === undefined) {
        const homeQuestion = getNextHomeownerQuestion(collectedFacts, answeredQuestionIds);
        if (homeQuestion) return homeQuestion;
    }

    // Phase 5: Persona exhaustion selector
    if (collectedFacts.additionalSituations === undefined) {
        return getQuestionById(QUESTION_IDS.ADDITIONAL_SITUATIONS);
    }

    // All done!
    return null;
}

// ============================================================
// Branch-Specific Logic
// ============================================================

function getNextSelfEmployedQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Business type
    if (!facts.businessType) {
        return getQuestionById(QUESTION_IDS.BUSINESS_TYPE);
    }

    // Business income
    if (facts.businessGrossIncome === undefined) {
        return getQuestionById(QUESTION_IDS.BUSINESS_GROSS_INCOME);
    }

    // Home office - gateway question
    if (facts.hasHomeOffice === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_HOME_OFFICE);
    }

    // Home office details (only if YES)
    if (facts.hasHomeOffice === true) {
        if (facts.homeOfficeSqft === undefined) {
            return getQuestionById(QUESTION_IDS.HOME_OFFICE_SQFT);
        }
        if (facts.homeTotalSqft === undefined) {
            return getQuestionById(QUESTION_IDS.HOME_TOTAL_SQFT);
        }
    }

    // Business vehicle - gateway question
    if (facts.hasBusinessVehicle === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_BUSINESS_VEHICLE);
    }

    // Business miles (only if YES)
    if (facts.hasBusinessVehicle === true && facts.businessMiles === undefined) {
        return getQuestionById(QUESTION_IDS.BUSINESS_MILES);
    }

    return null;
}

function getNextStudentQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Enrollment - gateway question
    if (facts.isEnrolledStudent === undefined) {
        return getQuestionById(QUESTION_IDS.IS_ENROLLED_STUDENT);
    }

    // If enrolled, ask education-specific questions
    if (facts.isEnrolledStudent === true) {
        if (facts.has1098T === undefined) {
            return getQuestionById(QUESTION_IDS.HAS_1098T);
        }

        if (facts.has1098T === true) {
            if (facts.tuitionPaid === undefined) {
                return getQuestionById(QUESTION_IDS.TUITION_PAID);
            }
            if (facts.booksSuppliesPaid === undefined) {
                return getQuestionById(QUESTION_IDS.BOOKS_SUPPLIES_PAID);
            }
        }
    }

    // Student loan interest (always ask)
    if (facts.hasStudentLoanInterest === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_STUDENT_LOAN_INTEREST);
    }

    if (facts.hasStudentLoanInterest === true && facts.studentLoanInterest === undefined) {
        return getQuestionById(QUESTION_IDS.STUDENT_LOAN_INTEREST_AMOUNT);
    }

    return null;
}

function getNextFamilyQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Number of children
    if (facts.numChildrenUnder17 === undefined) {
        return getQuestionById(QUESTION_IDS.NUM_CHILDREN_UNDER_17);
    }

    // Childcare - gateway question
    if (facts.hasChildcareExpenses === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_CHILDCARE_EXPENSES);
    }

    // Childcare amount (only if YES)
    if (facts.hasChildcareExpenses === true && facts.childcareAmount === undefined) {
        return getQuestionById(QUESTION_IDS.CHILDCARE_AMOUNT);
    }

    return null;
}

function getNextRetireeQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Social Security - gateway
    if (facts.receivesSocialSecurity === undefined) {
        return getQuestionById(QUESTION_IDS.RECEIVES_SOCIAL_SECURITY);
    }

    if (facts.receivesSocialSecurity === true && facts.socialSecurityAmount === undefined) {
        return getQuestionById(QUESTION_IDS.SOCIAL_SECURITY_AMOUNT);
    }

    // Pension - gateway
    if (facts.receivesPension === undefined) {
        return getQuestionById(QUESTION_IDS.RECEIVES_PENSION);
    }

    if (facts.receivesPension === true && facts.pensionAmount === undefined) {
        return getQuestionById(QUESTION_IDS.PENSION_AMOUNT);
    }

    return null;
}

function getNextAdjustmentQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // HSA - gateway
    if (facts.hasHsaContributions === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_HSA_CONTRIBUTIONS);
    }

    if (facts.hasHsaContributions === true && facts.hsaContributions === undefined) {
        return getQuestionById(QUESTION_IDS.HSA_CONTRIBUTION_AMOUNT);
    }

    // IRA - gateway
    if (facts.hasIraContributions === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_IRA_CONTRIBUTIONS);
    }

    if (facts.hasIraContributions === true && facts.iraContributions === undefined) {
        return getQuestionById(QUESTION_IDS.IRA_CONTRIBUTION_AMOUNT);
    }

    return null;
}

function getNextInvestorQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Dividends - gateway
    if (facts.hasDividendIncome === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_DIVIDEND_INCOME);
    }

    if (facts.hasDividendIncome === true) {
        if (facts.dividendIncomeAmount === undefined) {
            return getQuestionById(QUESTION_IDS.DIVIDEND_INCOME_AMOUNT);
        }
        if (facts.areDividendsQualified === undefined) {
            return getQuestionById(QUESTION_IDS.ARE_DIVIDENDS_QUALIFIED);
        }
    }

    // Capital gains - gateway
    if (facts.hasCapitalGains === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_CAPITAL_GAINS);
    }

    if (facts.hasCapitalGains === true && facts.capitalGainsAmount === undefined) {
        return getQuestionById(QUESTION_IDS.CAPITAL_GAINS_AMOUNT);
    }

    // Capital losses - gateway
    if (facts.hasCapitalLosses === undefined) {
        return getQuestionById(QUESTION_IDS.HAS_CAPITAL_LOSSES);
    }

    if (facts.hasCapitalLosses === true && facts.capitalLossesAmount === undefined) {
        return getQuestionById(QUESTION_IDS.CAPITAL_LOSSES_AMOUNT);
    }

    return null;
}

function getNextVeteranQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Is veteran - gateway
    if (facts.isVeteran === undefined) {
        return getQuestionById(QUESTION_IDS.IS_VETERAN);
    }

    if (facts.isVeteran === true) {
        // VA disability - gateway
        if (facts.receivesVaDisability === undefined) {
            return getQuestionById(QUESTION_IDS.RECEIVES_VA_DISABILITY);
        }

        if (facts.receivesVaDisability === true && facts.vaDisabilityAmount === undefined) {
            return getQuestionById(QUESTION_IDS.VA_DISABILITY_AMOUNT);
        }

        // Combat pay - gateway
        if (facts.hasCombatPay === undefined) {
            return getQuestionById(QUESTION_IDS.HAS_COMBAT_PAY);
        }

        if (facts.hasCombatPay === true && facts.combatPayAmount === undefined) {
            return getQuestionById(QUESTION_IDS.COMBAT_PAY_AMOUNT);
        }
    }

    return null;
}

function getNextHomeownerQuestion(
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    // Owns home - gateway
    if (facts.ownsHome === undefined) {
        return getQuestionById(QUESTION_IDS.OWNS_HOME);
    }

    if (facts.ownsHome === true) {
        // Mortgage interest - gateway
        if (facts.hasMortgageInterest === undefined) {
            return getQuestionById(QUESTION_IDS.HAS_MORTGAGE_INTEREST);
        }

        if (facts.hasMortgageInterest === true && facts.mortgageInterest === undefined) {
            return getQuestionById(QUESTION_IDS.MORTGAGE_INTEREST_AMOUNT);
        }

        // Property taxes - gateway
        if (facts.hasPropertyTaxes === undefined) {
            return getQuestionById(QUESTION_IDS.HAS_PROPERTY_TAXES);
        }

        if (facts.hasPropertyTaxes === true && facts.propertyTaxes === undefined) {
            return getQuestionById(QUESTION_IDS.PROPERTY_TAXES_AMOUNT);
        }
    }

    return null;
}

// ============================================================
// Helper Functions
// ============================================================

function getNextFromSequence(
    sequence: string[],
    facts: Record<string, FactValue>,
    answered: Set<string>
): QuestionNode | null {
    for (const questionId of sequence) {
        const questionFn = QUESTION_REGISTRY[questionId];
        if (!questionFn) continue;

        const question = questionFn();
        const factId = question.factId;

        // Check if this fact has been collected
        if (facts[factId] === undefined && !answered.has(questionId)) {
            return question;
        }
    }
    return null;
}

function getQuestionById(questionId: string): QuestionNode | null {
    const questionFn = QUESTION_REGISTRY[questionId];
    return questionFn ? questionFn() : null;
}

function hasIncomeType(facts: Record<string, FactValue>, type: string): boolean {
    const incomeTypes = facts.incomeTypes as string[] | undefined;
    return incomeTypes?.includes(type) ?? false;
}

function isYoungAdult(facts: Record<string, FactValue>): boolean {
    const dob = facts.dateOfBirth as string | undefined;
    if (!dob) return false;

    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age < 26;
}

// Re-export for convenience
export { getFilingStatusQuestion, detectPersonas };
