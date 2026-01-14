// User and session types for the Tax Optimization Platform

export interface User {
    id: string;
    email?: string;
    createdAt: string;
    lastActiveAt: string;
    preferences: UserPreferences;
}

export interface UserPreferences {
    theme: 'light' | 'dark' | 'system';
    showAdvancedOptions: boolean;
    rememberAnswers: boolean;
}

export interface Session {
    id: string;
    userId?: string;
    taxYear: number;
    createdAt: string;
    lastUpdatedAt: string;
    status: SessionStatus;
    estimatedRefund?: number;
    completionPercentage: number;
}

export type SessionStatus =
    | 'in_progress'
    | 'completed'
    | 'abandoned'
    | 'exported';

export interface SessionSummary {
    sessionId: string;
    taxYear: number;
    filingStatus?: string;
    estimatedRefund?: number;
    completionPercentage: number;
    lastUpdatedAt: string;
    status: SessionStatus;
}
