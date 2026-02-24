"use client"

import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { formatCurrency } from "@/lib/currency"

interface EvolutionData {
    month: string
    incomes: number
    expenses: number
}

interface EvolutionBarChartProps {
    data: EvolutionData[]
}

export function EvolutionBarChart({ data }: EvolutionBarChartProps) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-card border shadow-sm p-3 rounded-xl text-sm min-w-[150px]">
                    <p className="font-semibold text-foreground mb-2 capitalize">{label}</p>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {payload.map((entry: any, index: number) => (
                        <div key={index} className="flex justify-between items-center gap-4 mb-1">
                            <span className="flex items-center gap-1.5 text-muted-foreground">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                {entry.name}
                            </span>
                            <span className="font-medium text-foreground">
                                {formatCurrency(entry.value)}
                            </span>
                        </div>
                    ))}
                </div>
            )
        }
        return null
    }

    // Formatar R$ apenas com aberviação (ex: R$ 5k) para o YAxis ficar limpo
    const yAxisTickFormatter = (value: number) => {
        return new Intl.NumberFormat("pt-BR", {
            notation: "compact",
            compactDisplay: "short",
            style: "currency",
            currency: "BRL"
        }).format(value / 100) // divide por 100 pois ta em cents
    }

    return (
        <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle>Receitas vs Despesas</CardTitle>
                <CardDescription>Sua evolução financeira nos últimos 6 meses</CardDescription>
            </CardHeader>
            <CardContent>
                {!data.some(d => d.incomes > 0 || d.expenses > 0) ? (
                    <div className="h-[300px] mt-4 flex flex-col items-center justify-center text-sm border-2 border-dashed rounded-xl text-muted-foreground p-8 text-center bg-muted/20">
                        <p className="font-medium text-foreground mb-1">Nada por aqui (ainda)</p>
                        <p>Adicione transações financeiras para visualizar a evolução do seu patrimônio nos últimos meses.</p>
                    </div>
                ) : (
                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsBarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis
                                    dataKey="month"
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                                    tickMargin={12}
                                    className="capitalize"
                                />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                                    tickFormatter={yAxisTickFormatter}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted)/0.4)' }} />
                                <Bar
                                    dataKey="incomes"
                                    name="Receitas"
                                    fill="#10b981" // emerald-500
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={40}
                                />
                                <Bar
                                    dataKey="expenses"
                                    name="Despesas"
                                    fill="#ef4444" // red-500
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={40}
                                />
                            </RechartsBarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
