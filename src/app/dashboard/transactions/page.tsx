import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTransactions, getCategories } from "@/app/actions/transactions";
import { TransactionList } from "@/components/transactions/TransactionList";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    const [transactionsData, categoriesData] = await Promise.all([
        getTransactions(),
        getCategories(),
    ]);

    const transactions = transactionsData.success && transactionsData.data ? transactionsData.data : [];
    const categories = categoriesData.success && categoriesData.data ? categoriesData.data : [];

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    Dashboard
                </h1>
                <p className="text-muted-foreground">
                    Gerencie suas finanças em um só lugar.
                </p>
            </div>

            <TransactionList
                initialTransactions={transactions}
                categories={categories}
            />
        </div>
    );
}
