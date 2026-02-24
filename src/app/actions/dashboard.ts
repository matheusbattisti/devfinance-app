"use server"

import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { startOfMonth, endOfMonth, subMonths } from "date-fns"

async function requireAuth() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        throw new Error("Não autorizado")
    }
    return session.user.id
}

export async function getDashboardMetrics(month: number, year: number) {
    const userId = await requireAuth()

    const startDate = new Date(year, month - 1, 1) // mês é 1-indexado no param, mas Date usa 0-indexado
    const endDate = endOfMonth(startDate)

    // Consultar todas as transações do mês para economizar hits no banco
    const monthTransactions = await prisma.transaction.findMany({
        where: {
            userId,
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
        include: {
            category: true,
        },
        orderBy: {
            date: 'desc'
        }
    })

    // 1. CARDS / MÉTRICAS
    let incomes = 0
    let expenses = 0

    monthTransactions.forEach(t => {
        if (t.type === 'INCOME') incomes += t.amount
        if (t.type === 'EXPENSE') expenses += t.amount
    })

    const balance = incomes - expenses

    // 2. PIE CHART / CATEGORIAS (Apenas despesas do mês)
    const categoryExpensesMap = new Map<string, { value: number, color: string, name: string }>()

    monthTransactions.forEach(t => {
        if (t.type === 'EXPENSE') {
            const current = categoryExpensesMap.get(t.category.name)
            if (current) {
                current.value += t.amount
            } else {
                categoryExpensesMap.set(t.category.name, {
                    name: t.category.name,
                    value: t.amount,
                    color: t.category.color
                })
            }
        }
    })
    const expensesByCategory = Array.from(categoryExpensesMap.values())

    // 3. BAR CHART / EVOLUÇÃO (Últimos 6 meses independente do filtro)
    const sixMonthsAgo = subMonths(new Date(), 5)
    const startOfSixMonthsDate = startOfMonth(sixMonthsAgo)

    const sixMonthsTransactions = await prisma.transaction.findMany({
        where: {
            userId,
            date: {
                gte: startOfSixMonthsDate,
                lte: endOfMonth(new Date())
            }
        }
    })

    // Agrupando por mês
    const monthlyEvolutionMap = new Map<string, { incomes: number, expenses: number }>()

    // Pré-populando os 6 meses para garantir que mesmo meses vazios apareçam no gráfico
    for (let i = 5; i >= 0; i--) {
        const date = subMonths(new Date(), i)
        const key = `${date.toLocaleString('pt-BR', { month: 'short' })}`
        monthlyEvolutionMap.set(key, { incomes: 0, expenses: 0 })
    }

    sixMonthsTransactions.forEach(t => {
        const key = `${t.date.toLocaleString('pt-BR', { month: 'short' })}`
        const current = monthlyEvolutionMap.get(key)
        if (current) {
            if (t.type === 'INCOME') current.incomes += t.amount
            if (t.type === 'EXPENSE') current.expenses += t.amount
        }
    })

    const evolutionData = Array.from(monthlyEvolutionMap.entries()).map(([month, data]) => ({
        month,
        incomes: data.incomes,
        expenses: data.expenses
    }))

    return {
        metrics: { balance, incomes, expenses, savings: incomes - expenses },
        expensesByCategory,
        evolutionData,
        recentTransactions: monthTransactions.slice(0, 5) // Pegando as 5 primeiras
    }
}
