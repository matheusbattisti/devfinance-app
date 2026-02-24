"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { TransactionType } from "@prisma/client";
import { Loader2, Plus, Pencil } from "lucide-react";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { createTransaction, updateTransaction } from "@/app/actions/transactions";
import { parseCurrencyInput, formatCurrency } from "@/lib/currency";

const formSchema = z.object({
    amountStr: z.string().min(1, "O valor é obrigatório"),
    description: z.string().min(3, "Descrição muito curta").max(100, "Descrição muito longa"),
    type: z.nativeEnum(TransactionType),
    categoryId: z.string().min(1, "Selecione uma categoria"),
    date: z.string().min(1, "A data é obrigatória"),
});

export type TransactionFormValues = z.infer<typeof formSchema>;

interface Category {
    id: string;
    name: string;
}

interface TransactionFormDialogProps {
    categories: Category[];
    initialData?: {
        id: string;
        amount: number;
        description: string;
        type: TransactionType;
        categoryId: string;
        date: Date;
    };
}

export function TransactionFormDialog({ categories, initialData }: TransactionFormDialogProps) {
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isEditing = !!initialData;

    const form = useForm<TransactionFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            amountStr: initialData ? formatCurrency(initialData.amount) : "",
            description: initialData?.description || "",
            type: initialData?.type || TransactionType.EXPENSE,
            categoryId: initialData?.categoryId || "",
            // ISO string 'YYYY-MM-DD' for date input
            date: initialData ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        },
    });

    const onSubmit = async (values: TransactionFormValues) => {
        setIsSubmitting(true);

        try {
            const amountInCents = parseCurrencyInput(values.amountStr);

            if (amountInCents <= 0) {
                toast.error("O valor deve ser maior que zero");
                setIsSubmitting(false);
                return;
            }

            const transactionData = {
                amount: amountInCents,
                description: values.description,
                type: values.type,
                categoryId: values.categoryId,
                date: new Date(values.date),
            };

            const result = isEditing && initialData
                ? await updateTransaction(initialData.id, transactionData)
                : await createTransaction(transactionData);

            if (result.success) {
                toast.success(isEditing ? "Transação atualizada com sucesso!" : "Transação criada com sucesso!");
                setOpen(false);
                if (!isEditing) {
                    form.reset();
                }
            } else {
                toast.error(result.error || "Ocorreu um erro ao salvar.");
            }
        } catch {
            toast.error("Ocorreu um erro inesperado.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (val: string) => void) => {
        // Basic mask for testing
        let value = e.target.value.replace(/\D/g, "");
        if (value.length > 0) {
            value = (parseInt(value, 10) / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
            });
        }
        onChange(value);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {isEditing ? (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <Pencil className="h-4 w-4" />
                    </Button>
                ) : (
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Nova Transação
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Editar Transação" : "Nova Transação"}</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">

                        <FormField
                            control={form.control}
                            name="amountStr"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Valor</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="R$ 0,00"
                                            {...field}
                                            onChange={(e) => handleAmountChange(e, field.onChange)}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione o tipo" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value={TransactionType.EXPENSE}>Despesa</SelectItem>
                                            <SelectItem value={TransactionType.INCOME}>Receita</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Conta de Luz" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="categoryId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Categoria</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione uma categoria" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {categories.map((category) => (
                                                <SelectItem key={category.id} value={category.id}>
                                                    {category.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Data</FormLabel>
                                    <FormControl>
                                        <Input type="date" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditing ? "Salvar Alterações" : "Criar Transação"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
