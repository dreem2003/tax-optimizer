'use client';

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { ProgressSection } from '@/types/chat';
import {
    Hand,
    User,
    DollarSign,
    MinusCircle,
    Receipt,
    BadgeCheck,
    CheckCircle
} from 'lucide-react';

interface ProgressBarProps {
    sections: ProgressSection[];
    currentSection: string;
    completedSteps: number;
    totalSteps: number;
}

const sectionIcons: Record<string, React.ReactNode> = {
    welcome: <Hand className="w-4 h-4" />,
    personal: <User className="w-4 h-4" />,
    income: <DollarSign className="w-4 h-4" />,
    adjustments: <MinusCircle className="w-4 h-4" />,
    deductions: <Receipt className="w-4 h-4" />,
    credits: <BadgeCheck className="w-4 h-4" />,
    review: <CheckCircle className="w-4 h-4" />,
};

export function ProgressBar({
    sections,
    currentSection,
    completedSteps,
    totalSteps
}: ProgressBarProps) {
    const progressPercent = Math.round((completedSteps / totalSteps) * 100);

    return (
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="max-w-4xl mx-auto px-4 py-3">
                {/* Section Pills */}
                <div className="flex items-center gap-1 overflow-x-auto pb-3 scrollbar-hide">
                    {sections.map((section, index) => {
                        const isActive = section.id === currentSection;
                        const isCompleted = section.status === 'completed';
                        const isPending = section.status === 'pending';

                        return (
                            <div
                                key={section.id}
                                className={cn(
                                    'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors',
                                    isActive && 'bg-primary text-primary-foreground',
                                    isCompleted && !isActive && 'bg-primary/10 text-primary',
                                    isPending && !isActive && 'text-muted-foreground'
                                )}
                            >
                                <span
                                    className={cn(
                                        'flex items-center justify-center w-5 h-5 rounded-full text-xs',
                                        isCompleted && 'bg-primary text-primary-foreground',
                                        isActive && 'bg-primary-foreground text-primary',
                                        isPending && 'bg-muted text-muted-foreground'
                                    )}
                                >
                                    {isCompleted ? (
                                        <CheckCircle className="w-3 h-3" />
                                    ) : (
                                        sectionIcons[section.id] || index + 1
                                    )}
                                </span>
                                <span className="hidden sm:inline">{section.name}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-3">
                    <Progress value={progressPercent} className="h-1.5" />
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {progressPercent}%
                    </span>
                </div>
            </div>
        </div>
    );
}
