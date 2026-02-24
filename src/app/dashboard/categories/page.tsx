import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CategoryList } from "@/components/categories/CategoryList";

export const metadata = {
    title: "Categorias | DevFinance",
};

export default async function CategoriesPage() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        redirect("/login");
    }

    // Fetch das categorias com a contagem de transações usando Prisma Relation Count
    const categories = await prisma.category.findMany({
        where: { userId: session.user.id },
        include: {
            _count: {
                select: { transactions: true }
            }
        },
        orderBy: {
            name: 'asc'
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    Gerenciar Categorias
                </h1>
                <p className="text-muted-foreground">
                    Crie, edite e personalize as categorias das suas transações.
                </p>
            </div>

            <CategoryList categories={categories} />
        </div>
    );
}
