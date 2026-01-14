'use client';

import { useEffect, useRef } from 'react';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { useTaxStore } from '@/lib/store';
import { Calculator } from 'lucide-react';
import Link from 'next/link';

export default function ChatPage() {
    const initializeChat = useTaxStore((state) => state.initializeChat);
    const initRef = useRef(false);

    // Initialize chat on mount - reset ref when component unmounts
    useEffect(() => {
        if (initRef.current) return;
        initRef.current = true;
        initializeChat();

        // Reset ref on unmount so next mount will reinitialize
        return () => {
            initRef.current = false;
        };
    }, [initializeChat]);

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <header className="border-b shrink-0">
                <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <Calculator className="w-5 h-5 text-primary" />
                        <span className="font-semibold">Tax Optimizer</span>
                    </Link>
                    <div className="text-sm text-muted-foreground">
                        Tax Year 2025
                    </div>
                </div>
            </header>

            {/* Chat Container */}
            <main className="flex-1 min-h-0">
                <ChatContainer />
            </main>
        </div>
    );
}
