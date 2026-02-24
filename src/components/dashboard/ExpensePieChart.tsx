"use client"

import { Pie, PieChart as RechartsPieChart, Cell, ResponsiveContainer, Tooltip } from "recharts"

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { formatCurrency } from "@/lib/currency"

interface ExpenseData {
    name: string
    value: number
    color: string
}

interface ExpensePieChartProps {
    data: ExpenseData[]
}

export function ExpensePieChart({ data }: ExpensePieChartProps) {
    // Ordena por maior valor e pega os 5 maiores para não empastelar o gráfico
    const sortedData = [...data].sort((a, b) => b.value - a.value)
    const topData = sortedData.slice(0, 5)
    const others = sortedData.slice(5)

    const finalData = [...topData]
    if (others.length > 0) {
        const othersTotal = others.reduce((acc, curr) => acc + curr.value, 0)
        finalData.push({
            name: "Outros",
            value: othersTotal,
            color: "#94a3b8" // slate-400
        })
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-card border shadow-sm p-3 rounded-xl text-sm">
                    <p className="font-semibold text-foreground mb-1">{payload[0].name}</p>
                    <p className="text-muted-foreground">{formatCurrency(payload[0].value)}</p>
                </div>
            )
        }
        return null
    }

    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>Composição de Gastos</CardTitle>
                <CardDescription>Principais despesas do mês selecionado</CardDescription>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div className="h-[250px] flex items-center justify-center text-sm border-2 border-dashed rounded-xl text-muted-foreground">
                        Sem dados de despesa para exibir.
                    </div>
                ) : (
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie
                                    data={finalData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={2}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {finalData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="mt-4 grid grid-cols-2 gap-3">
                    {finalData.map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs">
                            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="truncate">{item.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
