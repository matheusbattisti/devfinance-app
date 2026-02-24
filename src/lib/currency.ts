export function formatCurrency(cents: number): string {
    const valueInReais = cents / 100;
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(valueInReais);
}

export function parseCurrencyInput(value: string): number {
    if (!value) return 0;
    // Remove tudo que não for número
    const numbers = value.replace(/\D/g, "");
    // Retorna já em centavos pois o número inteiro de "R$ 10,50" sem dígitos é 1050.
    return parseInt(numbers, 10);
}
