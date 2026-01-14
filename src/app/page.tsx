'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Calculator,
  Shield,
  FileText,
  Lightbulb,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-full bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-6 h-6 text-primary" />
            <span className="font-semibold text-lg">Tax Optimizer</span>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary">Tax Year 2025</Badge>
            <Link href="/chat">
              <Button size="sm">Start Estimate</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-4" variant="outline">
            Federal Tax Estimator
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            Maximize Your Tax Refund with{' '}
            <span className="text-primary">Intelligent Guidance</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            A chat-first tax optimization platform that helps you understand your
            federal tax outcome, identify every deduction and credit, and get the
            largest refund you're entitled to.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/chat">
              <Button size="lg" className="gap-2">
                Start Free Estimate
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              Learn How It Works
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Everything You Need to Optimize Your Taxes
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our intelligent platform guides you through the process with
              personalized questions and real-time calculations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<Calculator className="w-6 h-6" />}
              title="Smart Estimation"
              description="Get accurate federal tax estimates based on your unique situation"
            />
            <FeatureCard
              icon={<Lightbulb className="w-6 h-6" />}
              title="Optimization Tips"
              description="Discover deductions and credits you might be missing"
            />
            <FeatureCard
              icon={<FileText className="w-6 h-6" />}
              title="Document Guidance"
              description="Know exactly what documents you'll need to file"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Audit Protection"
              description="Understand which claims require extra documentation"
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground">
              Three simple steps to understand your tax situation
            </p>
          </div>

          <div className="space-y-8">
            <StepCard
              step={1}
              title="Answer Simple Questions"
              description="Our conversational interface asks you easy-to-understand questions about your income, deductions, and life situation. No tax jargon required."
            />
            <StepCard
              step={2}
              title="Get Personalized Insights"
              description="Based on your answers, we identify all applicable deductions and credits. We compare scenarios to find your optimal tax outcome."
            />
            <StepCard
              step={3}
              title="Review Your Results"
              description="See a clear breakdown of your estimated refund or amount owed, plus actionable recommendations to maximize your savings."
            />
          </div>
        </div>
      </section>

      {/* Supported Personas */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Built for Everyone</h2>
            <p className="text-muted-foreground">
              Whether you're a student or a retiree, we've got you covered
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <PersonaCard title="W-2 Employees" emoji="💼" />
            <PersonaCard title="Students" emoji="🎓" />
            <PersonaCard title="Self-Employed" emoji="🏠" />
            <PersonaCard title="Families" emoji="👨‍👩‍👧‍👦" />
            <PersonaCard title="Veterans" emoji="🎖️" />
            <PersonaCard title="Retirees" emoji="🌴" />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Optimize Your Taxes?
          </h2>
          <p className="text-muted-foreground mb-8">
            Start your free tax estimate today. No signup required.
          </p>
          <Link href="/chat">
            <Button size="lg" className="gap-2">
              Get Started Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calculator className="w-5 h-5" />
            <span className="text-sm">Tax Optimizer © 2025</span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            This is a tax estimator only. Not tax advice. Consult a tax professional
            for specific guidance.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="p-6 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </Card>
  );
}

function StepCard({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-6">
      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
        {step}
      </div>
      <div>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function PersonaCard({ title, emoji }: { title: string; emoji: string }) {
  return (
    <Card className="p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
      <span className="text-2xl">{emoji}</span>
      <span className="font-medium">{title}</span>
      <CheckCircle className="w-4 h-4 text-primary ml-auto" />
    </Card>
  );
}
