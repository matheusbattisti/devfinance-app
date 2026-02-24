"use server";

import Anthropic from "@anthropic-ai/sdk";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

interface FinancialData {
    month: string;
    totalIncomes: number;
    totalExpenses: number;
    balance: number;
    expensesByCategory: { name: string; value: number }[];
    recentTransactions: { description: string; amount: number; type: "INCOME" | "EXPENSE"; date: string }[];
}

export async function generateFinancialInsights(data: FinancialData) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return { success: false, error: "Não autorizado." };
        }

        if (!process.env.ANTHROPIC_API_KEY) {
            return {
                success: false,
                error: "A chave da API da IA (Claude) não está configurada no servidor (.env).",
            };
        }

        const prompt = `
Você é um analista financeiro pessoal especialista em inteligência financeira, conciso e amigável.
Baseado nos seguintes dados do mês de ${data.month}, gere um insight analisando os hábitos de consumo do usuário.

## Dados do Mês:
- Receitas Totais: ${(data.totalIncomes / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- Despesas Totais: ${(data.totalExpenses / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- Saldo/Economia do Mês: ${(data.balance / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}

## Gastos por Categoria:
${data.expensesByCategory.map(c => `- ${c.name}: ${(c.value / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join("\n")}

## Transações Recentes (Últimas 5):
${data.recentTransactions.map(t => `- ${t.description}: ${(t.amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} (${t.type})`).join("\n")}

Forneça sua resposta OBRIGATORIAMENTE em formato Markdown (você pode usar negritos, listas, e emojis). 
Seja direito ao ponto (máximo de 3 parágrafos curtos ou bullet points). 
Destaque a categoria de maior gasto e dê 1 dica acionável e gentil para economizar ou parabenize-o se a proporção de economia (Saldo) estiver ótima.
`;

        const response = await anthropic.messages.create({
            model: "claude-3-haiku-20240307", // Usando o Haiku por ser mais rápido e barato para tarefas corriqueiras
            max_tokens: 600,
            temperature: 0.7,
            system: "Você é um assistente financeiro prestativo que estrutura suas respostas diretamente em Markdown limpo e atrativo.",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error - The types from the SDK might not directly map text block
        const markdownContent = response.content[0]?.text || "Não foi possível gerar a análise no momento.";

        return { success: true, insights: markdownContent };
    } catch (error) {
        console.error("Erro ao gerar insights com a IA:", error);

        if (error instanceof Error) {
            if (error.message.includes("credit balance is too low") || error.message.includes("upgrade or purchase credits")) {
                return {
                    success: false,
                    error: "Sua conta da Anthropic está sem créditos. É necessário adicionar fundos (pre-paid) no painel de Billing em console.anthropic.com para usar a API."
                };
            }
            if (error.message.includes("API key")) {
                return { success: false, error: "Chave da API da Anthropic inválida." };
            }
        }

        return { success: false, error: "Falha ao se comunicar com a inteligência artificial. Verifique os logs do servidor." };
    }
}
