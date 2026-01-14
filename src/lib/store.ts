// Zustand store for chat and tax estimation state

import { create } from 'zustand';
import type {
    ConversationState,
    ChatMessage,
    FactValue,
    UserPersona,
    ProgressSection,
} from '@/types/chat';
import type { TaxFacts, TaxCalculation, OptimizationResult, FilingStatus } from '@/types/tax';
import { v4 as uuidv4 } from 'uuid';
import { getNextQuestion, getFilingStatusQuestion, detectPersonas } from '@/lib/chat/flow-engine';

// ============================================================
// Store Types
// ============================================================

interface TaxStore {
    // Session
    sessionId: string | null;
    taxYear: number;

    // Conversation
    messages: ChatMessage[];
    currentNodeId: string;
    collectedFacts: Record<string, FactValue>;
    confidenceScores: Record<string, number>;
    detectedPersonas: UserPersona[];

    // Progress
    progress: {
        currentSection: string;
        sections: ProgressSection[];
        completedSteps: number;
        totalSteps: number;
    };

    // Tax Data (derived from facts)
    taxFacts: Partial<TaxFacts> | null;
    calculation: TaxCalculation | null;
    optimization: OptimizationResult | null;

    // UI State
    isLoading: boolean;
    isStreaming: boolean;
    error: string | null;

    // Actions
    startSession: () => void;
    resetSession: () => void;
    clearMessages: () => void;
    initializeChat: () => void;
    askNextQuestion: () => void;
    addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
    updateMessage: (id: string, update: Partial<ChatMessage>) => void;
    setFact: (factId: string, value: FactValue, confidence?: number) => void;
    setCurrentNode: (nodeId: string) => void;
    setProgress: (section: string, step: number, total: number) => void;
    updateSectionStatus: (sectionId: string, status: ProgressSection['status']) => void;
    setPersonas: (personas: UserPersona[]) => void;
    setTaxFacts: (facts: Partial<TaxFacts>) => void;
    setCalculation: (calculation: TaxCalculation) => void;
    setOptimization: (optimization: OptimizationResult) => void;
    setLoading: (loading: boolean) => void;
    setStreaming: (streaming: boolean) => void;
    setError: (error: string | null) => void;
}

// ============================================================
// Initial State
// ============================================================

const initialSections: ProgressSection[] = [
    { id: 'welcome', name: 'Getting Started', status: 'pending' },
    { id: 'personal', name: 'Personal Info', status: 'pending' },
    { id: 'income', name: 'Income', status: 'pending' },
    { id: 'adjustments', name: 'Adjustments', status: 'pending' },
    { id: 'deductions', name: 'Deductions', status: 'pending' },
    { id: 'credits', name: 'Credits', status: 'pending' },
    { id: 'review', name: 'Review', status: 'pending' },
];

// ============================================================
// Store Implementation
// ============================================================

export const useTaxStore = create<TaxStore>()(
    (set, get) => ({
        // Initial State
        sessionId: null,
        taxYear: 2025,
        messages: [],
        currentNodeId: 'welcome_start',
        collectedFacts: {},
        confidenceScores: {},
        detectedPersonas: [],
        progress: {
            currentSection: 'welcome',
            sections: initialSections,
            completedSteps: 0,
            totalSteps: 25, // Approximate total questions
        },
        taxFacts: null,
        calculation: null,
        optimization: null,
        isLoading: false,
        isStreaming: false,
        error: null,

        // Actions
        startSession: () => {
            set({
                sessionId: uuidv4(),
                messages: [],
                currentNodeId: 'welcome_start',
                collectedFacts: {},
                confidenceScores: {},
                detectedPersonas: [],
                progress: {
                    currentSection: 'welcome',
                    sections: initialSections.map(s => ({ ...s, status: 'pending' as const })),
                    completedSteps: 0,
                    totalSteps: 25,
                },
                taxFacts: null,
                calculation: null,
                optimization: null,
                error: null,
            });
        },

        resetSession: () => {
            set({
                sessionId: null,
                messages: [],
                currentNodeId: 'welcome_start',
                collectedFacts: {},
                confidenceScores: {},
                detectedPersonas: [],
                progress: {
                    currentSection: 'welcome',
                    sections: initialSections.map(s => ({ ...s, status: 'pending' as const })),
                    completedSteps: 0,
                    totalSteps: 25,
                },
                taxFacts: null,
                calculation: null,
                optimization: null,
                error: null,
            });
        },

        clearMessages: () => {
            set({ messages: [] });
        },

        initializeChat: () => {
            // Always start fresh - reset everything including messages
            const newSessionId = uuidv4();

            set({
                sessionId: newSessionId,
                messages: [
                    {
                        id: uuidv4(),
                        role: 'assistant' as const,
                        content: "Welcome to Tax Optimizer! I'm here to help you estimate your 2025 federal taxes and find every deduction and credit you qualify for.\n\nBefore we begin, please note:\n• This is an **estimator only** — not a tax return\n• I'll ask simple questions to understand your situation\n• Your data stays private and secure\n\nLet's get started!",
                        timestamp: new Date().toISOString(),
                    },
                    {
                        id: uuidv4(),
                        role: 'assistant' as const,
                        content: "What's your filing status for 2025?",
                        timestamp: new Date().toISOString(),
                        question: getFilingStatusQuestion(),
                    },
                ],
                collectedFacts: {},
                confidenceScores: {},
                currentNodeId: 'filing_status',
                progress: {
                    currentSection: 'personal',
                    sections: [
                        { id: 'welcome', name: 'Getting Started', status: 'completed' as const },
                        { id: 'personal', name: 'Personal Info', status: 'in_progress' as const },
                        { id: 'income', name: 'Income', status: 'pending' as const },
                        { id: 'adjustments', name: 'Adjustments', status: 'pending' as const },
                        { id: 'deductions', name: 'Deductions', status: 'pending' as const },
                        { id: 'credits', name: 'Credits', status: 'pending' as const },
                        { id: 'review', name: 'Review', status: 'pending' as const },
                    ],
                    completedSteps: 1,
                    totalSteps: 25,
                },
            });
        },

        askNextQuestion: () => {
            const state = get();
            const nextQuestion = getNextQuestion(state.collectedFacts);

            if (nextQuestion) {
                // Update progress based on section
                const progress = state.progress;
                const newStep = progress.completedSteps + 1;

                get().addMessage({
                    role: 'assistant',
                    content: nextQuestion.question,
                    question: nextQuestion,
                });

                get().setProgress(progress.currentSection, newStep, progress.totalSteps);
            } else {
                // All questions answered - show completion message
                get().addMessage({
                    role: 'assistant',
                    content: "Great! I've gathered all the information I need. Let me calculate your tax estimate...",
                });
                get().updateSectionStatus('review', 'completed');
            }
        },


        addMessage: (message) => {
            const newMessage: ChatMessage = {
                ...message,
                id: uuidv4(),
                timestamp: new Date().toISOString(),
            };
            set((state) => ({
                messages: [...state.messages, newMessage],
            }));
        },

        updateMessage: (id, update) => {
            set((state) => ({
                messages: state.messages.map((m) =>
                    m.id === id ? { ...m, ...update } : m
                ),
            }));
        },

        setFact: (factId, value, confidence = 1.0) => {
            set((state) => ({
                collectedFacts: {
                    ...state.collectedFacts,
                    [factId]: value,
                },
                confidenceScores: {
                    ...state.confidenceScores,
                    [factId]: confidence,
                },
            }));
        },

        setCurrentNode: (nodeId) => {
            set({ currentNodeId: nodeId });
        },

        setProgress: (section, step, total) => {
            set((state) => ({
                progress: {
                    ...state.progress,
                    currentSection: section,
                    completedSteps: step,
                    totalSteps: total,
                },
            }));
        },

        updateSectionStatus: (sectionId, status) => {
            set((state) => ({
                progress: {
                    ...state.progress,
                    sections: state.progress.sections.map((s) =>
                        s.id === sectionId
                            ? { ...s, status, completedAt: status === 'completed' ? new Date().toISOString() : undefined }
                            : s
                    ),
                },
            }));
        },

        setPersonas: (personas) => {
            set({ detectedPersonas: personas });
        },

        setTaxFacts: (facts) => {
            set((state) => ({
                taxFacts: { ...state.taxFacts, ...facts },
            }));
        },

        setCalculation: (calculation) => {
            set({ calculation });
        },

        setOptimization: (optimization) => {
            set({ optimization });
        },

        setLoading: (loading) => {
            set({ isLoading: loading });
        },

        setStreaming: (streaming) => {
            set({ isStreaming: streaming });
        },

        setError: (error) => {
            set({ error });
        },
    })
);

// ============================================================
// Selector Hooks
// ============================================================

export const useMessages = () => useTaxStore((state) => state.messages);
export const useProgress = () => useTaxStore((state) => state.progress);
export const useTaxFacts = () => useTaxStore((state) => state.taxFacts);
export const useCalculation = () => useTaxStore((state) => state.calculation);
export const useOptimization = () => useTaxStore((state) => state.optimization);
export const useIsLoading = () => useTaxStore((state) => state.isLoading);

// ============================================================
// Helper Functions
// ============================================================

export function factsToTaxFacts(facts: Record<string, FactValue>): Partial<TaxFacts> {
    return {
        taxYear: 2025,
        filingStatus: (facts.filingStatus as FilingStatus) || 'single',
        dateOfBirth: (facts.dateOfBirth as string) || '',
        isBlind: (facts.isBlind as boolean) || false,
        dependents: (Array.isArray(facts.dependents) ? facts.dependents : []) as TaxFacts['dependents'],
        w2Income: (Array.isArray(facts.w2Income) ? facts.w2Income : []) as TaxFacts['w2Income'],
        interestIncome: (Array.isArray(facts.interestIncome) ? facts.interestIncome : []) as TaxFacts['interestIncome'],
        dividendIncome: (Array.isArray(facts.dividendIncome) ? facts.dividendIncome : []) as TaxFacts['dividendIncome'],
        scheduleC: facts.scheduleC as TaxFacts['scheduleC'] | undefined,
        otherIncome: (facts.otherIncome as number) || 0,
        studentLoanInterest: (facts.studentLoanInterest as number) || 0,
        hsaContributions: (facts.hsaContributions as number) || 0,
        traditionalIraContributions: (facts.traditionalIraContributions as number) || 0,
        selfEmploymentTaxDeduction: (facts.selfEmploymentTaxDeduction as number) || 0,
        educatorExpenses: (facts.educatorExpenses as number) || 0,
        medicalExpenses: (facts.medicalExpenses as number) || 0,
        saltPaid: (facts.saltPaid as number) || 0,
        mortgageInterest: (facts.mortgageInterest as number) || 0,
        mortgageInsurance: (facts.mortgageInsurance as number) || 0,
        charitableContributions: (Array.isArray(facts.charitableContributions) ? facts.charitableContributions : []) as TaxFacts['charitableContributions'],
        tuitionPaid: (facts.tuitionPaid as number) || 0,
        educationExpenses: (facts.educationExpenses as number) || 0,
        hasForm1098T: (facts.hasForm1098T as boolean) || false,
        childcareExpenses: (facts.childcareExpenses as number) || 0,
        stateOfResidence: facts.stateOfResidence as string,
        uploadedDocuments: [],
    };
}

// ============================================================
// Helper Functions
// ============================================================

function formatFilingStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        single: 'Single',
        married_filing_jointly: 'Married Filing Jointly',
        married_filing_separately: 'Married Filing Separately',
        head_of_household: 'Head of Household',
        qualifying_widow: 'Qualifying Surviving Spouse',
    };
    return labels[status] || status;
}

// Note: getFilingStatusQuestion and getNextQuestion are now imported from @/lib/chat/flow-engine
