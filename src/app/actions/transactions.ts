"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { TransactionType } from "@prisma/client";

// Zod schema matching database and form requirements
const transactionSchema = z.object({
    amount: z.number().positive("O valor deve ser maior que zero"),
    type: z.nativeEnum(TransactionType),
    description: z.string().min(3, "Descrição muito curta").max(100, "Descrição muito longa"),
    date: z.date(),
    categoryId: z.string().min(1, "Selecione uma categoria"),
});

type TransactionInput = z.infer<typeof transactionSchema>;

// Verifica sessão e lança erro caso não logado
async function requireAuth() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        throw new Error("Não autorizado");
    }
    return session.user.id;
}

export async function getTransactions(filterType?: TransactionType | "ALL") {
    try {
        const userId = await requireAuth();

        // TypeScript seguro com as propriedades opcionais do WhereInput no Prisma
        const transactions = await prisma.transaction.findMany({
            where: {
                userId,
                // Só aplica filtro TYPE caso o parâmetro seja explicitly INCOME ou EXPENSE
                ...(filterType && filterType !== "ALL" ? { type: filterType as TransactionType } : {}),
            },
            include: {
                category: true,
            },
            orderBy: {
                date: "desc",
            },
        });

        return { success: true, data: transactions };
    } catch (error) {
        console.error("Erro ao buscar transações:", error);
        if (error instanceof Error) return { success: false, error: error.message };
        return { success: false, error: "Erro interno ao carregar transações." };
    }
}

export async function getCategories() {
    try {
        const userId = await requireAuth();
        const categories = await prisma.category.findMany({
            where: { userId },
            orderBy: { name: "asc" },
        });
        return { success: true, data: categories };
    } catch (error) {
        console.error("Erro ao buscar categorias:", error);
        if (error instanceof Error) return { success: false, error: error.message };
        return { success: false, error: "Erro interno ao carregar categorias." };
    }
}

export async function createTransaction(data: TransactionInput) {
    try {
        const userId = await requireAuth();

        // Validação de inputs
        const validatedData = transactionSchema.parse(data);

        // Valida categoria do usuário
        const category = await prisma.category.findFirst({
            where: { id: validatedData.categoryId, userId }
        });

        if (!category) {
            return { success: false, error: "Categoria inválida ou não pertence ao usuário" };
        }

        const transaction = await prisma.transaction.create({
            data: {
                ...validatedData,
                userId,
            },
        });

        revalidatePath("/dashboard");
        return { success: true, data: transaction };
    } catch (error: unknown) {
        console.error("Erro ao criar transação:", error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: "Erro ao salvar transação" };
    }
}

export async function updateTransaction(id: string, data: TransactionInput) {
    try {
        const userId = await requireAuth();
        const validatedData = transactionSchema.parse(data);

        // Verifica se a transação atual pertence ao user e existe
        const existingTransaction = await prisma.transaction.findFirst({
            where: { id, userId }
        });

        if (!existingTransaction) {
            return { success: false, error: "Transação não encontrada" };
        }

        // Verifica se a categoria pertence ao user
        const category = await prisma.category.findFirst({
            where: { id: validatedData.categoryId, userId }
        });

        if (!category) {
            return { success: false, error: "Categoria inválida" };
        }

        const transaction = await prisma.transaction.update({
            where: { id },
            data: validatedData,
        });

        revalidatePath("/dashboard");
        return { success: true, data: transaction };
    } catch (error) {
        console.error("Erro ao atualizar transação:", error);
        if (error instanceof z.ZodError) {
            return { success: false, error: "Dados inválidos: Verifique os campos preenchidos." };
        }
        if (error instanceof Error) return { success: false, error: error.message };
        return { success: false, error: "Erro interno ao atualizar transação." };
    }
}

export async function deleteTransaction(id: string) {
    try {
        const userId = await requireAuth();

        // Sempre verifica a propriedade do id e userId na mesma instrução
        const result = await prisma.transaction.deleteMany({
            where: {
                id,
                userId
            }
        });

        if (result.count === 0) {
            return { success: false, error: "Transação não encontrada ou você não tem permissão" };
        }

        revalidatePath("/dashboard");
        return { success: true };
    } catch (error) {
        console.error("Erro ao deletar transação:", error);
        if (error instanceof Error) return { success: false, error: error.message };
        return { success: false, error: "Erro interno ao remover transação." };
    }
}
