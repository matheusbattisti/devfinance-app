import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PiggyBank, ArrowRight, PieChart, Sparkles, ShieldCheck, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between mx-auto px-4 md:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <PiggyBank className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">DevFinance</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Entrar
            </Link>
            <Button asChild>
              <Link href="/register">Criar Conta</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-24 pb-32 lg:pt-36 flex items-center justify-center text-center px-4">
          {/* Background Glows */}
          <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
            <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
          </div>

          <div className="mx-auto max-w-4xl flex flex-col items-center gap-8">
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-primary/10 border-primary/20">
              ✨ IA Financeira Integrada
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
              Domine seu dinheiro <br className="hidden sm:inline" />
              com <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">Inteligência</span>
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl/relaxed">
              O DevFinance não é apenas um rastreador de despesas. É o seu consultor financeiro pessoal impulsionado por IA, criando insights matemáticos para o seu bolso crescer de verdade.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 mt-4">
              <Button size="lg" className="h-12 px-8 text-base gap-2" asChild>
                <Link href="/register">
                  Começar Gratuitamente
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base" asChild>
                <Link href="/login">Já tenho uma conta</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t bg-muted/50 py-24 px-4">
          <div className="container mx-auto px-4 md:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Por que escolher o DevFinance?</h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Construído com tecnologias de ponta para fornecer a experiência que o seu dinheiro merece.
              </p>
            </div>

            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
              {/* Feature 1 */}
              <div className="rounded-2xl border bg-background p-8 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <PieChart className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-bold">Gráficos Analíticos</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Visualize seus gastos mensais através de gráficos de pizza e acompanhe a evolução dos últimos 6 meses com gráficos de barra limpos.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="rounded-2xl border bg-background p-8 shadow-sm transition-shadow hover:shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-bl-full -mr-8 -mt-8"></div>
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-500/10">
                  <Sparkles className="h-6 w-6 text-purple-500" />
                </div>
                <h3 className="mb-2 text-xl font-bold">Insights do Claude 3</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Ao invés de apenas anotar números, clique num botão e receba relatórios amigáveis em texto formulados por nossa Inteligência Artificial baseada nos seus hábitos.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="rounded-2xl border bg-background p-8 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/10">
                  <ShieldCheck className="h-6 w-6 text-emerald-500" />
                </div>
                <h3 className="mb-2 text-xl font-bold">Controle Seguro</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Suas finanças protegidas. Sistema robusto de Login e senhas criptografadas (Bcrypt). Suas requisições limitadas via Server Actions super seguras.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Mockup CTA */}
        <section className="py-24 px-4 container mx-auto text-center md:px-8">
          <div className="rounded-3xl bg-primary px-6 py-16 sm:p-20 shadow-xl overflow-hidden relative">
            {/* Abstract shapes for mockup */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
            <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-black/10 blur-3xl"></div>

            <div className="relative z-10 mx-auto max-w-2xl flex flex-col items-center">
              <Banknote className="h-16 w-16 text-white mb-6 opacity-80" />
              <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
                Pronto para mudar sua vida financeira?
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-foreground/80">
                Pare de usar planilhas complicadas. Junte-se a nós hoje mesmo e eleve sua percepção the riqueza e controle a um novo padrão visual.
              </p>
              <div className="mt-10 flex items-center justify-center gap-x-6">
                <Button size="lg" variant="secondary" className="h-12 px-8 text-base font-semibold" asChild>
                  <Link href="/register">Criar conta agora</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 md:py-12 px-4">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row md:px-8">
          <div className="flex items-center gap-2 text-muted-foreground">
            <PiggyBank className="h-4 w-4" />
            <p className="text-sm">
              © 2026 DevFinance. Desenvolvido para transformar vidas.
            </p>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground line-through opacity-50 cursor-not-allowed">Termos</Link>
            <Link href="#" className="hover:text-foreground line-through opacity-50 cursor-not-allowed">Privacidade</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
