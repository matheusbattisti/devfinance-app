import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDashboardMetrics } from "@/app/actions/dashboard";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { ExpensePieChart } from "@/components/dashboard/ExpensePieChart";
import { EvolutionBarChart } from "@/components/dashboard/EvolutionBarChart";
import { MonthSelector } from "@/components/dashboard/MonthSelector";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { AiInsights } from "@/components/dashboard/AiInsights";
import { ptBR } from "date-fns/locale";
import { format } from "date-fns";

interface DashboardProps {
    searchParams: {
        month?: string
        year?: string
    }
}

export default async function DashboardPage({ searchParams }: DashboardProps) {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        redirect("/login");
    }

    const { month, year } = searchParams;
    const currentMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const dashboardData = await getDashboardMetrics(currentMonth, currentYear);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">
                        Visão Geral
                    </h1>
                    <p className="text-muted-foreground">
                        Acompanhe suas métricas financeiras.
                    </p>
                </div>

                {/* Seletor de Período afeta a URL */}
                <MonthSelector />
            </div>

            <SummaryCards metrics={dashboardData.metrics} />

            <AiInsights
                monthString={format(new Date(currentYear, currentMonth - 1), "MMMM 'de' yyyy", { locale: ptBR })}
                balance={dashboardData.metrics.balance}
                totalIncomes={dashboardData.metrics.incomes}
                totalExpenses={dashboardData.metrics.expenses}
                expensesByCategory={dashboardData.expensesByCategory}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                recentTransactions={dashboardData.recentTransactions.slice(0, 10).map((t: any) => ({
                    description: t.description,
                    amount: t.amount,
                    type: t.type,
                    date: t.date.toISOString(),
                }))}
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <ExpensePieChart data={dashboardData.expensesByCategory} />
                <EvolutionBarChart data={dashboardData.evolutionData} />
            </div>

            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
                <RecentTransactions transactions={dashboardData.recentTransactions} />
            </div>
        </div>
    );
}
