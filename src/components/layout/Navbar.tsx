import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UserNav } from "./UserNav";
import Link from "next/link";

export async function Navbar() {
    const session = await getServerSession(authOptions);

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 flex h-16 items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href="/dashboard" className="flex items-center space-x-2">
                        <span className="text-xl font-bold text-emerald-500 tracking-tight">Dev<span className="text-foreground">Finance</span></span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                        <Link href="/dashboard" className="transition-colors hover:text-foreground/80 text-foreground/60">
                            Resumo
                        </Link>
                        <Link href="/dashboard/transactions" className="transition-colors hover:text-foreground/80 text-foreground/60">
                            Transações
                        </Link>
                        <Link href="/dashboard/categories" className="transition-colors hover:text-foreground/80 text-foreground/60">
                            Categorias
                        </Link>
                    </nav>
                </div>
                <div className="flex flex-1 items-center justify-end">
                    {session?.user && <UserNav user={session.user} />}
                </div>
            </div>
        </header>
    );
}
