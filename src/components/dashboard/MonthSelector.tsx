"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getMonth, getYear, setMonth } from "date-fns"

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i) // range de 5 anos

export function MonthSelector() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const currentMonth = searchParams.get("month") ? parseInt(searchParams.get("month")!) : getMonth(new Date()) + 1
    const currentUrlYear = searchParams.get("year") ? parseInt(searchParams.get("year")!) : getYear(new Date())

    const handleMonthChange = (monthStr: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set("month", monthStr)
        router.push(`?${params.toString()}`)
    }

    const handleYearChange = (yearStr: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set("year", yearStr)
        router.push(`?${params.toString()}`)
    }

    return (
        <div className="flex items-center gap-2 bg-card border shadow-sm p-1.5 rounded-lg">
            <Select value={currentMonth.toString()} onValueChange={handleMonthChange}>
                <SelectTrigger className="w-[140px] border-none shadow-none h-8 font-medium">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
                        // Fake date to extract month string name
                        const d = setMonth(new Date(), month - 1)
                        const name = d.toLocaleString("pt-BR", { month: "long" })
                        return (
                            <SelectItem key={month} value={month.toString()} className="capitalize">
                                {name}
                            </SelectItem>
                        )
                    })}
                </SelectContent>
            </Select>

            <span className="text-muted-foreground/30">|</span>

            <Select value={currentUrlYear.toString()} onValueChange={handleYearChange}>
                <SelectTrigger className="w-[90px] border-none shadow-none h-8 font-medium">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {years.map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                            {year}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
