import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/currency";
import { ArrowDownCircle, ArrowUpCircle, Wallet, Target } from "lucide-react";

interface SummaryCardsProps {
    metrics: {
        balance: number;
        incomes: number;
        expenses: number;
        savings: number;
    };
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Saldo Total */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Saldo Atual
                    </CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.balance)}</div>
                    <p className="text-xs text-muted-foreground">
                        +20.1% em relação ao último mês
                    </p>
                </CardContent>
            </Card>

            {/* Receitas */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Receitas
                    </CardTitle>
                    <ArrowUpCircle className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.incomes)}</div>
                    <p className="text-xs text-muted-foreground">
                        Entradas do mês atual
                    </p>
                </CardContent>
            </Card>

            {/* Despesas */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Despesas
                    </CardTitle>
                    <ArrowDownCircle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.expenses)}</div>
                    <p className="text-xs text-muted-foreground">
                        Saídas do mês atual
                    </p>
                </CardContent>
            </Card>

            {/* Economia */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Economia
                    </CardTitle>
                    <Target className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.savings)}</div>
                    <p className="text-xs text-muted-foreground">
                        Valor poupado este mês
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
