'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTaxStore } from '@/lib/store';
import { Send, Paperclip, Mic } from 'lucide-react';

export function InputArea() {
    const [message, setMessage] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const { addMessage, isLoading, isStreaming } = useTaxStore();

    const handleSend = () => {
        if (!message.trim() || isLoading || isStreaming) return;

        addMessage({
            role: 'user',
            content: message.trim(),
        });

        setMessage('');
        inputRef.current?.focus();

        // In a full implementation, this would trigger the chat API
        // For now, we'll add a simulated response
        setTimeout(() => {
            useTaxStore.getState().addMessage({
                role: 'assistant',
                content: 'Thank you for your message. Let me process that information.',
            });
        }, 1000);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex items-center gap-2">
            {/* Attachment Button */}
            <Button
                variant="ghost"
                size="icon"
                className="shrink-0 text-muted-foreground hover:text-foreground"
                aria-label="Attach file"
            >
                <Paperclip className="w-5 h-5" />
            </Button>

            {/* Input Field */}
            <div className="relative flex-1">
                <Input
                    ref={inputRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message or ask a question..."
                    className="pr-10 py-5"
                    disabled={isLoading || isStreaming}
                />
            </div>

            {/* Send Button */}
            <Button
                size="icon"
                onClick={handleSend}
                disabled={!message.trim() || isLoading || isStreaming}
                className="shrink-0"
            >
                <Send className="w-4 h-4" />
            </Button>
        </div>
    );
}
