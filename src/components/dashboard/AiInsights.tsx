"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generateFinancialInsights } from "@/app/actions/ai";

interface AiInsightsProps {
    monthString: string;
    totalIncomes: number;
    totalExpenses: number;
    balance: number;
    expensesByCategory: { name: string; value: number }[];
    recentTransactions: { description: string; amount: number; type: "INCOME" | "EXPENSE"; date: string }[];
}

export function AiInsights({
    monthString,
    totalIncomes,
    totalExpenses,
    balance,
    expensesByCategory,
    recentTransactions
}: AiInsightsProps) {
    const [insights, setInsights] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const data = {
                month: monthString,
                totalIncomes,
                totalExpenses,
                balance,
                expensesByCategory,
                recentTransactions
            };

            const result = await generateFinancialInsights(data);

            if (result.success && result.insights) {
                setInsights(result.insights);
            } else {
                setError(result.error || "Ocorreu um erro ao gerar os insights.");
            }
        } catch {
            setError("Erro crítico ao contatar o servidor.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="col-span-full border-primary/20 bg-gradient-to-br from-card to-background relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />

            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="space-y-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Insights da IA
                    </CardTitle>
                    <CardDescription>
                        Deixe o Claude ser seu analista financeiro particular deste mês.
                    </CardDescription>
                </div>
                {!insights && !isLoading && (
                    <Button onClick={handleAnalyze} className="gap-2 shrink-0">
                        <Sparkles className="h-4 w-4" />
                        Analisar Meus Gastos
                    </Button>
                )}
            </CardHeader>
            <CardContent className="pt-4">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground animate-pulse">
                        <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
                        <p>A inteligência artificial está processando suas finanças...</p>
                        <p className="text-xs mt-1">Isso geralmente leva alguns segundos.</p>
                    </div>
                )}

                {error && (
                    <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-4 rounded-xl">
                        <AlertCircle className="h-5 w-5" />
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {insights && !isLoading && (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-muted/50 rounded-xl bg-muted/30 p-5 md:p-6 border">
                        <ReactMarkdown>{insights}</ReactMarkdown>
                    </div>
                )}

                {insights && !isLoading && (
                    <div className="mt-6 flex justify-end">
                        <Button variant="outline" size="sm" onClick={handleAnalyze} className="gap-2">
                            Refazer Análise
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
