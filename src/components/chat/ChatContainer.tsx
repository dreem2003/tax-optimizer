'use client';

import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './MessageBubble';
import { InputArea } from './InputArea';
import { ProgressBar } from './ProgressBar';
import { useTaxStore, useMessages, useProgress } from '@/lib/store';
import { cn } from '@/lib/utils';

export function ChatContainer() {
    const messages = useMessages();
    const progress = useProgress();
    const isLoading = useTaxStore((state) => state.isLoading);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="flex flex-col h-full bg-background">
            {/* Progress Bar */}
            <ProgressBar
                sections={progress.sections}
                currentSection={progress.currentSection}
                completedSteps={progress.completedSteps}
                totalSteps={progress.totalSteps}
            />

            {/* Messages Area */}
            <ScrollArea
                ref={scrollRef}
                className="flex-1 px-4 py-6"
            >
                <div className="max-w-3xl mx-auto space-y-4">
                    {messages.length === 0 ? (
                        <WelcomeMessage />
                    ) : (
                        messages.map((message) => (
                            <MessageBubble key={message.id} message={message} />
                        ))
                    )}

                    {isLoading && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <LoadingDots />
                            <span className="text-sm">Thinking...</span>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="max-w-3xl mx-auto p-4">
                    <InputArea />
                </div>
            </div>
        </div>
    );
}

function WelcomeMessage() {
    return (
        <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <svg
                    className="w-8 h-8 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                </svg>
            </div>
            <h2 className="text-2xl font-semibold mb-2">
                Welcome to Tax Optimizer
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
                I'll help you estimate your federal taxes for 2025 and find every deduction and credit you qualify for.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <InfoCard
                    icon="🔒"
                    title="Private & Secure"
                    description="Your data stays on your device"
                />
                <InfoCard
                    icon="💡"
                    title="Smart Guidance"
                    description="Personalized recommendations"
                />
                <InfoCard
                    icon="📊"
                    title="Clear Results"
                    description="Understand your tax situation"
                />
            </div>
        </div>
    );
}

function InfoCard({
    icon,
    title,
    description
}: {
    icon: string;
    title: string;
    description: string;
}) {
    return (
        <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 text-left">
            <span className="text-xl">{icon}</span>
            <div>
                <p className="font-medium text-sm">{title}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}

function LoadingDots() {
    return (
        <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.3s]" />
            <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]" />
            <div className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" />
        </div>
    );
}
