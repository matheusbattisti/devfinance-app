"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UserNavProps {
    user: {
        name?: string | null;
        email?: string | null;
    };
}

export function UserNav({ user }: UserNavProps) {
    return (
        <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">
                Olá, <strong className="text-foreground">{user.name || user.email?.split('@')[0]}</strong>
            </span>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="gap-2 text-muted-foreground hover:text-foreground"
            >
                <LogOut className="h-4 w-4" />
                Sair
            </Button>
        </div>
    );
}
