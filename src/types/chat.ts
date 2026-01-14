// Chat and conversation types for the Tax Optimization Platform

export type MessageRole = 'system' | 'assistant' | 'user';

export type QuestionType =
    | 'single_choice'
    | 'multiple_choice'
    | 'number'
    | 'currency'
    | 'text'
    | 'date'
    | 'yes_no'
    | 'document_upload'
    | 'confirm';

export type UserPersona =
    | 'w2_employee'
    | 'student'
    | 'self_employed'
    | 'family_with_dependents'
    | 'veteran'
    | 'investor'
    | 'retiree';

// ============================================================
// Conversation State
// ============================================================

export interface ConversationState {
    sessionId: string;
    startedAt: string;
    lastUpdatedAt: string;
    currentNodeId: string;
    completedNodes: string[];
    collectedFacts: Record<string, FactValue>;
    confidenceScores: Record<string, number>;
    detectedPersonas: UserPersona[];
    activeTaxModules: string[];
    progress: ConversationProgress;
}

export interface ConversationProgress {
    totalSteps: number;
    completedSteps: number;
    currentSection: string;
    sections: ProgressSection[];
}

export interface ProgressSection {
    id: string;
    name: string;
    status: 'pending' | 'in_progress' | 'completed' | 'skipped';
    completedAt?: string;
}

// ============================================================
// Facts
// ============================================================

export type FactValue =
    | string
    | number
    | boolean
    | string[]
    | Record<string, unknown>
    | null;

export interface CollectedFact {
    id: string;
    value: FactValue;
    source: 'user_input' | 'document_extraction' | 'inference' | 'default';
    confidence: number;
    collectedAt: string;
    questionId?: string;
    documentId?: string;
}

// ============================================================
// Messages
// ============================================================

export interface ChatMessage {
    id: string;
    role: MessageRole;
    content: string;
    timestamp: string;
    question?: QuestionNode;
    answer?: UserAnswer;
    isStreaming?: boolean;
}

export interface UserAnswer {
    questionId: string;
    value: FactValue;
    answeredAt: string;
}

// ============================================================
// Question Graph
// ============================================================

export interface QuestionNode {
    id: string;
    type: QuestionType;
    question: string;
    helpText?: string;
    options?: QuestionOption[];
    validation?: ValidationRule;
    factId: string; // Which fact this populates
    defaultValue?: FactValue;

    // Dynamic next node determination
    getNextNode: (answer: FactValue, state: ConversationState) => string | null;

    // Which tax modules this might trigger
    triggers?: string[];

    // Skip conditions
    skipIf?: (state: ConversationState) => boolean;
}

export interface QuestionOption {
    value: string;
    label: string;
    description?: string;
    icon?: string;
}

export interface ValidationRule {
    type: 'required' | 'min' | 'max' | 'pattern' | 'custom';
    value?: number | string | RegExp;
    message: string;
    validate?: (value: FactValue) => boolean;
}

// ============================================================
// Flow Sections
// ============================================================

export interface FlowSection {
    id: string;
    name: string;
    description: string;
    icon: string;
    entryNodeId: string;
    exitNodeId: string;
    requiredFor: UserPersona[];
    optionalFor: UserPersona[];
}

// Core flow sections
export const FLOW_SECTIONS: FlowSection[] = [
    {
        id: 'welcome',
        name: 'Getting Started',
        description: 'Introduction and basic information',
        icon: 'hand-wave',
        entryNodeId: 'welcome_start',
        exitNodeId: 'welcome_end',
        requiredFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
        optionalFor: [],
    },
    {
        id: 'personal',
        name: 'Personal Information',
        description: 'Filing status and dependents',
        icon: 'user',
        entryNodeId: 'personal_start',
        exitNodeId: 'personal_end',
        requiredFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
        optionalFor: [],
    },
    {
        id: 'income',
        name: 'Income',
        description: 'Wages, self-employment, investments',
        icon: 'dollar-sign',
        entryNodeId: 'income_start',
        exitNodeId: 'income_end',
        requiredFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
        optionalFor: [],
    },
    {
        id: 'adjustments',
        name: 'Adjustments',
        description: 'Deductions from gross income',
        icon: 'minus-circle',
        entryNodeId: 'adjustments_start',
        exitNodeId: 'adjustments_end',
        requiredFor: [],
        optionalFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
    },
    {
        id: 'deductions',
        name: 'Deductions',
        description: 'Standard or itemized deductions',
        icon: 'receipt',
        entryNodeId: 'deductions_start',
        exitNodeId: 'deductions_end',
        requiredFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
        optionalFor: [],
    },
    {
        id: 'credits',
        name: 'Credits',
        description: 'Tax credits and savings',
        icon: 'badge-check',
        entryNodeId: 'credits_start',
        exitNodeId: 'credits_end',
        requiredFor: [],
        optionalFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
    },
    {
        id: 'review',
        name: 'Review',
        description: 'Final review and results',
        icon: 'check-circle',
        entryNodeId: 'review_start',
        exitNodeId: 'review_end',
        requiredFor: ['w2_employee', 'student', 'self_employed', 'family_with_dependents', 'veteran', 'investor', 'retiree'],
        optionalFor: [],
    },
];

// ============================================================
// SSE Events
// ============================================================

export type SSEEventType =
    | 'message_start'
    | 'message_delta'
    | 'message_end'
    | 'question'
    | 'progress_update'
    | 'calculation_update'
    | 'error';

export interface SSEEvent {
    type: SSEEventType;
    data: unknown;
    timestamp: string;
}

export interface MessageDeltaEvent {
    type: 'message_delta';
    data: {
        messageId: string;
        delta: string;
    };
}

export interface QuestionEvent {
    type: 'question';
    data: {
        messageId: string;
        question: QuestionNode;
    };
}
