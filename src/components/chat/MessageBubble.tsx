'use client';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import type { ChatMessage } from '@/types/chat';
import { QuestionCard } from './QuestionCard';

interface MessageBubbleProps {
    message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
    const isUser = message.role === 'user';
    const isAssistant = message.role === 'assistant';

    return (
        <div
            className={cn(
                'flex gap-3',
                isUser ? 'flex-row-reverse' : 'flex-row'
            )}
        >
            {/* Avatar */}
            <Avatar className="w-8 h-8 shrink-0">
                <AvatarFallback
                    className={cn(
                        isUser
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                    )}
                >
                    {isUser ? 'U' : 'T'}
                </AvatarFallback>
            </Avatar>

            {/* Message Content */}
            <div
                className={cn(
                    'flex flex-col gap-2 max-w-[80%]',
                    isUser ? 'items-end' : 'items-start'
                )}
            >
                {/* Text Bubble */}
                {message.content && (
                    <Card
                        className={cn(
                            'px-4 py-3 shadow-sm',
                            isUser
                                ? 'bg-primary text-primary-foreground rounded-tr-sm'
                                : 'bg-muted rounded-tl-sm'
                        )}
                    >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </Card>
                )}

                {/* Question Card (if this message contains a question) */}
                {message.question && (
                    <QuestionCard question={message.question} messageId={message.id} />
                )}

                {/* Timestamp */}
                <span className="text-xs text-muted-foreground">
                    {formatTime(message.timestamp)}
                </span>
            </div>
        </div>
    );
}

function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
