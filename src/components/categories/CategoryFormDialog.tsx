"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Plus, Pencil } from "lucide-react";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { HexColorPicker } from "react-colorful";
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
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { createCategory, updateCategory } from "@/app/actions/categories";

const formSchema = z.object({
    name: z.string().min(2, "Nome muito curto").max(50, "Nome longo demais"),
    color: z.string().min(4, "Cor inválida").max(9, "Cor inválida"),
    icon: z.string().min(1, "Selecione um emoji"),
});

export type CategoryFormValues = z.infer<typeof formSchema>;

interface CategoryFormDialogProps {
    initialData?: {
        id: string;
        name: string;
        color: string;
        icon: string;
        isDefault: boolean;
    };
}

export function CategoryFormDialog({ initialData }: CategoryFormDialogProps) {
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isEditing = !!initialData;

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: initialData?.name || "",
            color: initialData?.color || "#3b82f6", // Default Blue
            icon: initialData?.icon || "📁",       // Default Icon
        },
    });

    const onSubmit = async (values: CategoryFormValues) => {
        setIsSubmitting(true);

        try {
            const result = isEditing && initialData
                ? await updateCategory(initialData.id, values)
                : await createCategory(values);

            if (result.success) {
                toast.success(isEditing ? "Categoria atualizada com sucesso!" : "Categoria criada!");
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
                        Nova Categoria
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Editar Categoria" : "Nova Categoria"}</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nome da Categoria</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Viagem" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex items-center gap-6">
                            <FormField
                                control={form.control}
                                name="icon"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Ícone</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button variant="outline" className="w-[60px] h-[60px] text-2xl" type="button">
                                                    {field.value}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0 border-none" align="start">
                                                <EmojiPicker
                                                    onEmojiClick={(emojiData: EmojiClickData) => field.onChange(emojiData.emoji)}
                                                    lazyLoadEmojis={true}
                                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                    theme={"auto" as any}
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="color"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col flex-1">
                                        <FormLabel>Cor de Destaque</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className="w-full justify-start gap-3 h-[60px]"
                                                    type="button"
                                                >
                                                    <div
                                                        className="w-6 h-6 rounded-full border shadow-sm"
                                                        style={{ backgroundColor: field.value }}
                                                    />
                                                    <span className="font-mono text-muted-foreground">{field.value}</span>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto" align="start">
                                                <HexColorPicker color={field.value} onChange={field.onChange} />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditing ? "Salvar Alterações" : "Criar Categoria"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
