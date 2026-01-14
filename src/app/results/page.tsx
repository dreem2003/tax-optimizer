'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useTaxStore, useCalculation, useOptimization } from '@/lib/store';
import {
    Calculator,
    Download,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    CheckCircle,
    Lightbulb,
    FileText
} from 'lucide-react';

export default function ResultsPage() {
    const calculation = useCalculation();
    const optimization = useOptimization();

    // If no calculation yet, show placeholder
    if (!calculation) {
        return (
            <div className="min-h-full bg-background flex items-center justify-center">
                <Card className="p-8 text-center max-w-md">
                    <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-xl font-semibold mb-2">No Results Yet</h2>
                    <p className="text-muted-foreground mb-6">
                        Complete the tax interview to see your estimated results.
                    </p>
                    <Link href="/chat">
                        <Button>Start Interview</Button>
                    </Link>
                </Card>
            </div>
        );
    }

    const isRefund = calculation.refundOrOwed > 0;
    const amount = Math.abs(calculation.refundOrOwed);

    return (
        <div className="min-h-full bg-background pb-16">
            {/* Header */}
            <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
                <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
                    <Link href="/chat" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Interview</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                            <Download className="w-4 h-4" />
                            Export PDF
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                {/* Main Result Card */}
                <Card className="p-8 mb-8 text-center bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                    <Badge className="mb-4" variant={isRefund ? 'default' : 'destructive'}>
                        {isRefund ? 'Estimated Refund' : 'Estimated Amount Owed'}
                    </Badge>
                    <div className="flex items-center justify-center gap-2 mb-2">
                        {isRefund ? (
                            <TrendingUp className="w-8 h-8 text-green-600" />
                        ) : (
                            <TrendingDown className="w-8 h-8 text-red-600" />
                        )}
                        <span className={`text-5xl font-bold ${isRefund ? 'text-green-600' : 'text-red-600'}`}>
                            ${amount.toLocaleString()}
                        </span>
                    </div>
                    <p className="text-muted-foreground">
                        Tax Year {calculation.taxYear} • {formatFilingStatus(calculation.filingStatus)}
                    </p>
                </Card>

                {/* Quick Stats */}
                <div className="grid sm:grid-cols-3 gap-4 mb-8">
                    <StatCard
                        label="Total Income"
                        value={`$${calculation.grossIncome.toLocaleString()}`}
                        icon={<TrendingUp className="w-4 h-4" />}
                    />
                    <StatCard
                        label="Total Deductions"
                        value={`$${calculation.deductionAmount.toLocaleString()}`}
                        sublabel={calculation.deductionUsed === 'standard' ? 'Standard' : 'Itemized'}
                        icon={<FileText className="w-4 h-4" />}
                    />
                    <StatCard
                        label="Total Credits"
                        value={`$${calculation.totalCredits.toLocaleString()}`}
                        icon={<CheckCircle className="w-4 h-4" />}
                    />
                </div>

                {/* Recommendations */}
                {optimization && optimization.recommendations.length > 0 && (
                    <Card className="p-6 mb-8">
                        <div className="flex items-center gap-2 mb-4">
                            <Lightbulb className="w-5 h-5 text-primary" />
                            <h2 className="text-lg font-semibold">Recommendations</h2>
                        </div>
                        <div className="space-y-3">
                            {optimization.recommendations.map((rec) => (
                                <div
                                    key={rec.id}
                                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                                >
                                    <Badge
                                        variant={rec.impact === 'high' ? 'default' : 'secondary'}
                                        className="shrink-0"
                                    >
                                        {rec.impact}
                                    </Badge>
                                    <div>
                                        <p className="font-medium">{rec.title}</p>
                                        <p className="text-sm text-muted-foreground">{rec.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Income Breakdown */}
                <Card className="p-6 mb-8">
                    <h2 className="text-lg font-semibold mb-4">Income Breakdown</h2>
                    <div className="space-y-3">
                        {calculation.lineItems
                            .filter((item) => item.category === 'income')
                            .map((item) => (
                                <LineItem key={item.id} item={item} />
                            ))}
                        <Separator />
                        <div className="flex justify-between font-semibold">
                            <span>Gross Income</span>
                            <span>${calculation.grossIncome.toLocaleString()}</span>
                        </div>
                    </div>
                </Card>

                {/* Adjustments */}
                {calculation.totalAdjustments > 0 && (
                    <Card className="p-6 mb-8">
                        <h2 className="text-lg font-semibold mb-4">Adjustments to Income</h2>
                        <div className="space-y-3">
                            {calculation.lineItems
                                .filter((item) => item.category === 'adjustment')
                                .map((item) => (
                                    <LineItem key={item.id} item={item} isDeduction />
                                ))}
                            <Separator />
                            <div className="flex justify-between font-semibold">
                                <span>Adjusted Gross Income (AGI)</span>
                                <span>${calculation.adjustedGrossIncome.toLocaleString()}</span>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Deductions */}
                <Card className="p-6 mb-8">
                    <h2 className="text-lg font-semibold mb-4">Deductions</h2>
                    <div className="space-y-3">
                        {calculation.lineItems
                            .filter((item) => item.category === 'deduction')
                            .map((item) => (
                                <LineItem key={item.id} item={item} isDeduction />
                            ))}
                        <Separator />
                        <div className="flex justify-between font-semibold">
                            <span>Taxable Income</span>
                            <span>${calculation.taxableIncome.toLocaleString()}</span>
                        </div>
                    </div>
                </Card>

                {/* Credits */}
                {calculation.credits.length > 0 && (
                    <Card className="p-6 mb-8">
                        <h2 className="text-lg font-semibold mb-4">Tax Credits</h2>
                        <div className="space-y-3">
                            {calculation.credits.map((credit) => (
                                <div
                                    key={credit.creditId}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-2">
                                        <span>{credit.name}</span>
                                        {credit.isRefundable && (
                                            <Badge variant="outline" className="text-xs">
                                                Refundable
                                            </Badge>
                                        )}
                                    </div>
                                    <span className="text-green-600 font-medium">
                                        -${credit.amount.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Audit Risk Items */}
                {calculation.auditRiskItems.length > 0 && (
                    <Card className="p-6 mb-8 border-amber-200 bg-amber-50/50">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                            <h2 className="text-lg font-semibold">Items Requiring Extra Documentation</h2>
                        </div>
                        <div className="space-y-3">
                            {calculation.auditRiskItems.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 p-3 rounded-lg bg-background"
                                >
                                    <Badge
                                        variant={item.riskLevel === 'high' ? 'destructive' : 'secondary'}
                                        className="shrink-0"
                                    >
                                        {item.riskLevel}
                                    </Badge>
                                    <div>
                                        <p className="font-medium">{item.area}</p>
                                        <p className="text-sm text-muted-foreground">{item.reason}</p>
                                        <p className="text-sm text-primary mt-1">{item.recommendation}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Summary */}
                <Card className="p-6">
                    <h2 className="text-lg font-semibold mb-4">Tax Summary</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span>Tax Before Credits</span>
                            <span>${calculation.taxBeforeCredits.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-green-600">
                            <span>Total Credits</span>
                            <span>-${calculation.totalCredits.toLocaleString()}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-semibold">
                            <span>Total Tax</span>
                            <span>${calculation.totalTax.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                            <span>Federal Withholding</span>
                            <span>-${calculation.totalWithholding.toLocaleString()}</span>
                        </div>
                        <Separator />
                        <div className={`flex justify-between text-lg font-bold ${isRefund ? 'text-green-600' : 'text-red-600'}`}>
                            <span>{isRefund ? 'Estimated Refund' : 'Estimated Amount Owed'}</span>
                            <span>${amount.toLocaleString()}</span>
                        </div>
                    </div>
                </Card>
            </main>
        </div>
    );
}

function StatCard({
    label,
    value,
    sublabel,
    icon,
}: {
    label: string;
    value: string;
    sublabel?: string;
    icon: React.ReactNode;
}) {
    return (
        <Card className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
                {icon}
                <span className="text-sm">{label}</span>
            </div>
            <p className="text-xl font-semibold">{value}</p>
            {sublabel && <p className="text-sm text-muted-foreground">{sublabel}</p>}
        </Card>
    );
}

function LineItem({
    item,
    isDeduction = false,
}: {
    item: { name: string; amount: number; explanation: string };
    isDeduction?: boolean;
}) {
    return (
        <div className="flex items-start justify-between">
            <div>
                <p>{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.explanation}</p>
            </div>
            <span className={`font-medium ${isDeduction ? 'text-green-600' : ''}`}>
                {isDeduction ? '-' : ''}${item.amount.toLocaleString()}
            </span>
        </div>
    );
}

function formatFilingStatus(status: string): string {
    const labels: Record<string, string> = {
        single: 'Single',
        married_filing_jointly: 'Married Filing Jointly',
        married_filing_separately: 'Married Filing Separately',
        head_of_household: 'Head of Household',
        qualifying_widow: 'Qualifying Surviving Spouse',
    };
    return labels[status] || status;
}
