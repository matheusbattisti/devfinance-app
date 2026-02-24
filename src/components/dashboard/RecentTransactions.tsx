"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/currency"
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react"

interface Transaction {
    id: string
    description: string
    amount: number
    type: "INCOME" | "EXPENSE"
    date: Date
    category: {
        icon: string
        color: string
        name: string
    }
}

interface RecentTransactionsProps {
    transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
    return (
        <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle>Transações Recentes</CardTitle>
                <CardDescription>
                    Suas últimas 5 atividades no período selecionado.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {transactions.length === 0 ? (
                    <div className="h-32 flex flex-col items-center justify-center text-sm border-2 border-dashed rounded-xl text-muted-foreground bg-muted/20 p-4 text-center">
                        Nenhuma transação financeira efetuada neste período.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {transactions.map((t) => (
                            <div key={t.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                                        style={{ backgroundColor: `${t.category.color}20` }}
                                    >
                                        {t.category.icon}
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <p className="text-sm font-medium leading-none">{t.description}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.category.color }} />
                                                {t.category.name}
                                            </span>
                                            <span>•</span>
                                            <span>{new Date(t.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className={`font-medium ${t.type === 'INCOME' ? 'text-emerald-500' : ''}`}>
                                        {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                                    </div>
                                    {t.type === 'INCOME' ? (
                                        <ArrowUpCircle className="w-4 h-4 text-emerald-500/50" />
                                    ) : (
                                        <ArrowDownCircle className="w-4 h-4 text-destructive/50" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
