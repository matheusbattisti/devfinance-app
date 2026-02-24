"use server";

import { z } from "zod";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";

const registerSchema = z
    .object({
        name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
        email: z.string().email("Email inválido"),
        password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "As senhas não coincidem",
        path: ["confirmPassword"],
    });

export async function registerUser(prevState: unknown, formData: FormData) {
    try {
        const rawData = Object.fromEntries(formData);
        const validatedData = registerSchema.safeParse(rawData);

        if (!validatedData.success) {
            return {
                error: "Dados inválidos. Verifique os campos preenchidos.",
                fieldErrors: validatedData.error.flatten().fieldErrors,
            };
        }

        const { name, email, password } = validatedData.data;

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return { error: "Este email já está em uso." };
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const defaultCategories = [
            { name: "Alimentação", color: "#f87171", icon: "🍔", isDefault: true },
            { name: "Transporte", color: "#60a5fa", icon: "🚌", isDefault: true },
            { name: "Lazer", color: "#fbbf24", icon: "🎬", isDefault: true },
            { name: "Saúde", color: "#34d399", icon: "💊", isDefault: true },
            { name: "Moradia", color: "#a78bfa", icon: "🏠", isDefault: true },
            { name: "Salário", color: "#10b981", icon: "💰", isDefault: true },
            { name: "Freelance", color: "#2dd4bf", icon: "💻", isDefault: true },
        ];

        await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                categories: {
                    create: defaultCategories,
                },
            },
        });

        return { success: true };
    } catch (error) {
        console.error("Erro no registro:", error);
        if (error instanceof Error) return { error: error.message };
        return { error: "Ocorreu um erro interno. Tente novamente." };
    }
}
