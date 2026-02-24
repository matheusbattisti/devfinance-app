import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { subDays, subMonths, addDays } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
    const userEmail = 'matheus@teste.com'
    console.log(`Buscando ou criando usuário ${userEmail}...`)

    let user = await prisma.user.findUnique({
        where: { email: userEmail }
    })

    // Se o usuário não existir, vamos criá-lo (igual na action de auth)
    if (!user) {
        const hashedPassword = await bcrypt.hash('123456', 10)

        // Categorias default
        const defaultCategories = [
            { name: "Alimentação", color: "#f87171", icon: "🍔", isDefault: true },
            { name: "Transporte", color: "#60a5fa", icon: "🚌", isDefault: true },
            { name: "Lazer", color: "#fbbf24", icon: "🎬", isDefault: true },
            { name: "Saúde", color: "#34d399", icon: "💊", isDefault: true },
            { name: "Moradia", color: "#a78bfa", icon: "🏠", isDefault: true },
            { name: "Salário", color: "#10b981", icon: "💰", isDefault: true },
            { name: "Freelance", color: "#2dd4bf", icon: "💻", isDefault: true },
        ]

        user = await prisma.user.create({
            data: {
                email: userEmail,
                name: 'Matheus',
                password: hashedPassword,
                categories: {
                    create: defaultCategories
                }
            }
        })
        console.log('Usuário Matheus criado!')
    } else {
        // Se ele já existir, vamos garantir que não tenha transações para não duplicar no Seed.
        console.log('Limpando transações antigas do usuário Matheus para o Seed limpo...')
        await prisma.transaction.deleteMany({
            where: { userId: user.id }
        })
    }

    // Buscar as categorias desse usuário
    const categoriesDb = await prisma.category.findMany({
        where: { userId: user.id }
    })

    // Mapear por nome para facilitar na hora de gerar
    function getCat(name: string) {
        const c = categoriesDb.find(cat => cat.name === name)
        if (!c) throw new Error(`Cat ${name} não encontrada`)
        return c.id
    }

    const catAlimentacao = getCat("Alimentação")
    const catTransporte = getCat("Transporte")
    const catLazer = getCat("Lazer")
    const catSaude = getCat("Saúde")
    const catMoradia = getCat("Moradia")
    const catSalario = getCat("Salário")
    const catFreelance = getCat("Freelance")

    console.log('Semeando 30+ transações variadas nos últimos meses...')

    const today = new Date()

    const seedTransactions = [
        // MES ATUAL (Variadas)
        { amount: 1500000, type: "INCOME", description: "Salário Refatorado", date: today, categoryId: catSalario },
        { amount: 150000, type: "EXPENSE", description: "Aluguel Mensal", date: subDays(today, 2), categoryId: catMoradia },
        { amount: 5500, type: "EXPENSE", description: "Ifood Lanche", date: subDays(today, 1), categoryId: catAlimentacao },
        { amount: 20000, type: "EXPENSE", description: "Farmácia", date: subDays(today, 5), categoryId: catSaude },
        { amount: 3000, type: "EXPENSE", description: "Uber - Reunião", date: subDays(today, 7), categoryId: catTransporte },
        { amount: 25000, type: "INCOME", description: "Projeto Landing Page", date: subDays(today, 10), categoryId: catFreelance },
        { amount: 12050, type: "EXPENSE", description: "Mercado Central", date: subDays(today, 12), categoryId: catAlimentacao },
        { amount: 8500, type: "EXPENSE", description: "Cinema - Duna Part 2", date: subDays(today, 14), categoryId: catLazer },

        // MÊS - 1
        { amount: 1500000, type: "INCOME", description: "Salário Refatorado", date: subMonths(today, 1), categoryId: catSalario },
        { amount: 150000, type: "EXPENSE", description: "Aluguel Mensal", date: subDays(subMonths(today, 1), -5), categoryId: catMoradia },
        { amount: 4890, type: "EXPENSE", description: "MCDonalds", date: subDays(subMonths(today, 1), 3), categoryId: catAlimentacao },
        { amount: 7650, type: "EXPENSE", description: "Abastecimento Mês", date: subDays(subMonths(today, 1), -10), categoryId: catTransporte },
        { amount: 35000, type: "INCOME", description: "Consultoria Next.js", date: subDays(subMonths(today, 1), -14), categoryId: catFreelance },

        // MÊS - 2
        { amount: 1400000, type: "INCOME", description: "Salário Refatorado", date: subMonths(today, 2), categoryId: catSalario },
        { amount: 150000, type: "EXPENSE", description: "Aluguel Mensal", date: subDays(subMonths(today, 2), -5), categoryId: catMoradia },
        { amount: 180000, type: "EXPENSE", description: "PS5", date: subDays(subMonths(today, 2), 15), categoryId: catLazer },
        { amount: 14500, type: "EXPENSE", description: "Mercadinho", date: subDays(subMonths(today, 2), -10), categoryId: catAlimentacao },

        // MÊS - 3
        { amount: 1400000, type: "INCOME", description: "Salário Antigo", date: subMonths(today, 3), categoryId: catSalario },
        { amount: 35000, type: "EXPENSE", description: "Conta de Luz", date: subDays(subMonths(today, 3), -5), categoryId: catMoradia },
        { amount: 15000, type: "EXPENSE", description: "Médico Particular", date: subDays(subMonths(today, 3), -19), categoryId: catSaude },
        { amount: 45000, type: "INCOME", description: "Freela React Native", date: subDays(subMonths(today, 3), 10), categoryId: catFreelance },
        { amount: 150000, type: "EXPENSE", description: "Aluguel", date: subMonths(today, 3), categoryId: catMoradia },

        // MÊS - 4
        { amount: 1400000, type: "INCOME", description: "Salário", date: subMonths(today, 4), categoryId: catSalario },
        { amount: 150000, type: "EXPENSE", description: "Aluguel", date: subMonths(today, 4), categoryId: catMoradia },
        { amount: 4500, type: "EXPENSE", description: "Pizza com amigos", date: subDays(subMonths(today, 4), -8), categoryId: catAlimentacao },
        { amount: 10000, type: "EXPENSE", description: "Concerto de Carro", date: subDays(subMonths(today, 4), -12), categoryId: catTransporte },

        // MÊS - 5
        { amount: 1400000, type: "INCOME", description: "Salário", date: subMonths(today, 5), categoryId: catSalario },
        { amount: 150000, type: "EXPENSE", description: "Aluguel", date: subMonths(today, 5), categoryId: catMoradia },
        { amount: 12000, type: "EXPENSE", description: "Restaurante Chique", date: subDays(subMonths(today, 5), -2), categoryId: catAlimentacao },
        { amount: 8000, type: "EXPENSE", description: "Show musical", date: subDays(subMonths(today, 5), -20), categoryId: catLazer },
    ] as const

    // Criando em log
    for (const t of seedTransactions) {
        await prisma.transaction.create({
            data: {
                ...t,
                userId: user.id
            }
        })
    }

    console.log(`Seed completo! Foram criadas ${seedTransactions.length} transações p/ Matheus.`)
}

main()
    .catch((e) => {
        console.error("ERRO NO SEED: ", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
