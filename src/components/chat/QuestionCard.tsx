'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useTaxStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { QuestionNode, FactValue } from '@/types/chat';

interface QuestionCardProps {
    question: QuestionNode;
    messageId: string;
}

export function QuestionCard({ question, messageId }: QuestionCardProps) {
    const [selectedValue, setSelectedValue] = useState<FactValue>(null);
    const [inputValue, setInputValue] = useState('');
    const { setFact, addMessage, askNextQuestion } = useTaxStore();
    const [isAnswered, setIsAnswered] = useState(false);

    const handleSubmit = (value: FactValue) => {
        if (value === null || value === '') return;

        // Save the fact
        setFact(question.factId, value);

        // Add user's answer as a message
        addMessage({
            role: 'user',
            content: formatAnswer(value, question),
            answer: {
                questionId: question.id,
                value,
                answeredAt: new Date().toISOString(),
            },
        });

        // Mark as answered
        setIsAnswered(true);

        // Trigger next question after short delay
        setTimeout(() => {
            askNextQuestion();
        }, 300);
    };

    if (isAnswered) {
        return null; // Don't show the question card after answering
    }

    return (
        <Card className="p-4 w-full max-w-md bg-card border-2 shadow-md">
            {/* Question Header */}
            <div className="mb-4">
                <p className="font-medium text-sm">{question.question}</p>
                {question.helpText && (
                    <p className="text-xs text-muted-foreground mt-1">{question.helpText}</p>
                )}
            </div>

            {/* Question Input Based on Type */}
            {question.type === 'yes_no' && (
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        className={cn(
                            'flex-1',
                            selectedValue === true && 'border-primary bg-primary/5'
                        )}
                        onClick={() => handleSubmit(true)}
                    >
                        Yes
                    </Button>
                    <Button
                        variant="outline"
                        className={cn(
                            'flex-1',
                            selectedValue === false && 'border-primary bg-primary/5'
                        )}
                        onClick={() => handleSubmit(false)}
                    >
                        No
                    </Button>
                </div>
            )}

            {question.type === 'single_choice' && question.options && (
                <div className="space-y-2">
                    {question.options.map((option) => (
                        <Button
                            key={option.value}
                            variant="outline"
                            className={cn(
                                'w-full justify-start text-left h-auto py-3 px-4',
                                selectedValue === option.value && 'border-primary bg-primary/5'
                            )}
                            onClick={() => handleSubmit(option.value)}
                        >
                            <div>
                                <p className="font-medium">{option.label}</p>
                                {option.description && (
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {option.description}
                                    </p>
                                )}
                            </div>
                        </Button>
                    ))}
                </div>
            )}

            {question.type === 'multiple_choice' && question.options && (
                <MultipleChoiceInput
                    options={question.options}
                    onSubmit={handleSubmit}
                />
            )}

            {(question.type === 'number' || question.type === 'currency') && (
                <div className="space-y-3">
                    <div className="relative">
                        {question.type === 'currency' && (
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                $
                            </span>
                        )}
                        <Input
                            type="number"
                            placeholder={question.type === 'currency' ? '0.00' : 'Enter a number'}
                            className={cn(question.type === 'currency' && 'pl-7')}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleSubmit(Number(inputValue));
                                }
                            }}
                        />
                    </div>
                    <Button
                        className="w-full"
                        onClick={() => handleSubmit(Number(inputValue))}
                        disabled={!inputValue}
                    >
                        Continue
                    </Button>
                </div>
            )}

            {question.type === 'text' && (
                <div className="space-y-3">
                    <Input
                        type="text"
                        placeholder="Enter your answer"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleSubmit(inputValue);
                            }
                        }}
                    />
                    <Button
                        className="w-full"
                        onClick={() => handleSubmit(inputValue)}
                        disabled={!inputValue}
                    >
                        Continue
                    </Button>
                </div>
            )}

            {question.type === 'date' && (
                <div className="space-y-3">
                    <Input
                        type="date"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                    />
                    <Button
                        className="w-full"
                        onClick={() => handleSubmit(inputValue)}
                        disabled={!inputValue}
                    >
                        Continue
                    </Button>
                </div>
            )}
        </Card>
    );
}

// ============================================================
// Multiple Choice Helper Component
// ============================================================

interface MultipleChoiceInputProps {
    options: { value: string; label: string; description?: string }[];
    onSubmit: (values: string[]) => void;
}

function MultipleChoiceInput({ options, onSubmit }: MultipleChoiceInputProps) {
    const [selected, setSelected] = useState<string[]>([]);

    const toggleOption = (value: string) => {
        setSelected((prev) =>
            prev.includes(value)
                ? prev.filter((v) => v !== value)
                : [...prev, value]
        );
    };

    return (
        <div className="space-y-3">
            <div className="space-y-2">
                {options.map((option) => (
                    <Button
                        key={option.value}
                        variant="outline"
                        className={cn(
                            'w-full justify-start text-left h-auto py-3 px-4',
                            selected.includes(option.value) && 'border-primary bg-primary/5'
                        )}
                        onClick={() => toggleOption(option.value)}
                    >
                        <div className="flex items-center gap-3 w-full">
                            <div
                                className={cn(
                                    'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0',
                                    selected.includes(option.value)
                                        ? 'border-primary bg-primary'
                                        : 'border-muted-foreground/30'
                                )}
                            >
                                {selected.includes(option.value) && (
                                    <svg
                                        className="w-3 h-3 text-primary-foreground"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={3}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                )}
                            </div>
                            <div>
                                <p className="font-medium">{option.label}</p>
                                {option.description && (
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {option.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </Button>
                ))}
            </div>
            <Button
                className="w-full"
                onClick={() => onSubmit(selected)}
                disabled={selected.length === 0}
            >
                Continue
            </Button>
        </div>
    );
}

// ============================================================
// Helper Functions
// ============================================================

function formatAnswer(value: FactValue, question: QuestionNode): string {
    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    if (Array.isArray(value)) {
        const labels = value.map((v) => {
            const option = question.options?.find((o) => o.value === v);
            return option?.label || v;
        });
        return labels.join(', ');
    }

    if (typeof value === 'number' && question.type === 'currency') {
        return `$${value.toLocaleString()}`;
    }

    if (question.options) {
        const option = question.options.find((o) => o.value === value);
        return option?.label || String(value);
    }

    return String(value);
}
