"use client";

import { CategoryDeleteDialog } from "./CategoryDeleteDialog";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { Badge } from "@/components/ui/badge";

interface Category {
    id: string;
    name: string;
    color: string;
    icon: string;
    isDefault: boolean;
    _count?: {
        transactions: number;
    }
}

interface CategoryListProps {
    categories: Category[];
}

export function CategoryList({ categories }: CategoryListProps) {
    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-card p-4 rounded-xl border shadow-sm">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight">Minhas Categorias</h2>
                    <p className="text-sm text-muted-foreground">Gerencie como você classifica suas transações.</p>
                </div>
                <CategoryFormDialog />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {categories.length === 0 ? (
                    <div className="col-span-full h-32 flex items-center justify-center border-2 border-dashed rounded-xl text-muted-foreground">
                        Nenhuma categoria cadastrada.
                    </div>
                ) : (
                    categories.map((category) => (
                        <div
                            key={category.id}
                            className="group relative flex flex-col bg-card border shadow-sm rounded-xl p-5 hover:border-primary/30 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div
                                    className="w-12 h-12 flex items-center justify-center rounded-2xl text-2xl shadow-sm"
                                    style={{ backgroundColor: `${category.color}20`, border: `1px solid ${category.color}40` }}
                                >
                                    {category.icon}
                                </div>

                                {category.isDefault && (
                                    <Badge variant="secondary" className="text-[10px] font-semibold tracking-wider uppercase">Padrão</Badge>
                                )}
                            </div>

                            <div className="flex-1">
                                <h3 className="font-medium text-lg text-card-foreground flex items-center gap-2">
                                    <span
                                        className="w-2.5 h-2.5 flex-shrink-0 rounded-full"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    {category.name}
                                </h3>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {category._count?.transactions || 0} transações criadas
                                </p>
                            </div>

                            {/* Ações Visíveis no Hover (desktop) ou Fixo (mobile) */}
                            <div className="absolute top-4 right-4 flex opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                <CategoryFormDialog initialData={category} />

                                {!category.isDefault && (
                                    <CategoryDeleteDialog
                                        categoryId={category.id}
                                        categoryName={category.name}
                                    />
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
