"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";

// Zod schema matching database and form requirements
const categorySchema = z.object({
    name: z.string().min(2, "O nome precisa ter pelo menos 2 caracteres").max(50, "Nome muito longo"),
    color: z.string().min(4, "Cor inválida").max(9, "Cor inválida").regex(/^#/, "A cor deve ser um código HEX (ex: #f87171)"),
    icon: z.string().min(1, "Selecione um ícone"),
});

export type CategoryInput = z.infer<typeof categorySchema>;

// Verifica sessão e lança erro caso não logado
async function requireAuth() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        throw new Error("Não autorizado");
    }
    return session.user.id;
}

export async function createCategory(data: CategoryInput) {
    try {
        const userId = await requireAuth();

        // Validação de inputs
        const validatedData = categorySchema.parse(data);

        const category = await prisma.category.create({
            data: {
                ...validatedData,
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                isDefault: false,
                userId,
            },
        });

        revalidatePath("/dashboard/categories");
        revalidatePath("/dashboard"); // Também atualizamos os modais do dashboard inicial
        return { success: true, data: category };
    } catch (error: unknown) {
        console.error("Erro ao criar categoria:", error);
        if (error instanceof z.ZodError) {
            return { success: false, error: "Dados da categoria inválidos." };
        }
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: "Erro interno ao salvar categoria." };
    }
}

export async function updateCategory(id: string, data: CategoryInput) {
    try {
        const userId = await requireAuth();
        const validatedData = categorySchema.parse(data);

        // Verifica se a categoria atual pertence ao user e existe
        const existingCategory = await prisma.category.findFirst({
            where: { id, userId }
        });

        if (!existingCategory) {
            return { success: false, error: "Categoria não encontrada" };
        }

        const category = await prisma.category.update({
            where: { id },
            data: validatedData,
        });

        revalidatePath("/dashboard/categories");
        revalidatePath("/dashboard");
        return { success: true, data: category };
    } catch (error: unknown) {
        console.error("Erro ao atualizar categoria:", error);
        if (error instanceof z.ZodError) {
            return { success: false, error: "Dados da categoria inválidos." };
        }
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: "Erro interno ao atualizar categoria." };
    }
}

export async function deleteCategory(id: string) {
    try {
        const userId = await requireAuth();

        const category = await prisma.category.findFirst({
            where: { id, userId }
        });

        if (!category) {
            return { success: false, error: "Categoria não encontrada ou sem permissão" };
        }

        if (category.isDefault) {
            return { success: false, error: "Categorias padrões do sistema não podem ser excluídas." };
        }

        // Verificando uso em transações
        const transactionCount = await prisma.transaction.count({
            where: { categoryId: id }
        });

        if (transactionCount > 0) {
            return {
                success: false,
                error: `Não é possível excluir. Existem ${transactionCount} transações associadas a esta categoria. Edite ou exclua as transações primeiro.`
            };
        }

        await prisma.category.delete({
            where: { id }
        });

        revalidatePath("/dashboard/categories");
        revalidatePath("/dashboard");
        return { success: true };
    } catch (error) {
        console.error("Erro ao deletar categoria:", error);
        if (error instanceof Error) return { success: false, error: error.message };
        return { success: false, error: "Erro interno ao remover categoria." };
    }
}
