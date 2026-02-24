"use client";

import { useState } from "react";
import { TransactionType } from "@prisma/client";
import { formatCurrency } from "@/lib/currency";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransactionFormDialog } from "./TransactionFormDialog";
import { TransactionDeleteDialog } from "./TransactionDeleteDialog";

interface Category {
    id: string;
    name: string;
}

interface Transaction {
    id: string;
    amount: number;
    description: string;
    type: TransactionType;
    date: Date;
    categoryId: string;
    category: Category;
}

interface TransactionListProps {
    initialTransactions: Transaction[];
    categories: Category[];
}

export function TransactionList({ initialTransactions, categories }: TransactionListProps) {
    const [filter, setFilter] = useState<TransactionType | "ALL">("ALL");

    const filteredTransactions = initialTransactions.filter((t) => {
        if (filter === "ALL") return true;
        return t.type === filter;
    });

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <Tabs defaultValue="ALL" onValueChange={(v) => setFilter(v as TransactionType | "ALL")}>
                    <TabsList>
                        <TabsTrigger value="ALL">Todas</TabsTrigger>
                        <TabsTrigger value={TransactionType.INCOME}>Receitas</TabsTrigger>
                        <TabsTrigger value={TransactionType.EXPENSE}>Despesas</TabsTrigger>
                    </TabsList>
                </Tabs>

                <TransactionFormDialog categories={categories} />
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Descrição</TableHead>
                            <TableHead>Categoria</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                            <TableHead className="w-[100px] text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    Nenhuma transação encontrada.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell>
                                        {new Date(transaction.date).toLocaleDateString("pt-BR")}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {transaction.description}
                                    </TableCell>
                                    <TableCell>
                                        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary text-secondary-foreground">
                                            {transaction.category.name}
                                        </div>
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${transaction.type === TransactionType.INCOME ? "text-emerald-500" : "text-destructive"}`}>
                                        {transaction.type === TransactionType.INCOME ? "+" : "-"}
                                        {formatCurrency(transaction.amount)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <TransactionFormDialog
                                                categories={categories}
                                                initialData={{
                                                    ...transaction,
                                                    // Parse date nicely for initialData prop
                                                }}
                                            />
                                            <TransactionDeleteDialog transactionId={transaction.id} />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
