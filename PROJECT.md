# DevFinance

**Descrição:** Dashboard de finanças pessoais onde o usuário registra receitas e despesas, visualiza gráficos de gastos por categoria e evolução mensal, e recebe análises inteligentes dos seus gastos via IA.

**Stack:** Next.js 14 com App Router, PostgreSQL, Prisma, NextAuth.js, Claude API, Tailwind, shadcn/ui

## Banco de dados (Prisma + PostgreSQL)
- **User:** email, senha hasheada com bcrypt, nome
- **Transaction:** valor em centavos (integer), tipo (receita/despesa), descrição, data, referência ao usuário e categoria
- **Category:** nome, cor, ícone (emoji), referência ao usuário (cada usuário tem suas próprias categorias)
- **Categorias padrão criadas no cadastro:** Alimentação, Transporte, Lazer, Saúde, Moradia, Salário, Freelance

## Funcionalidades
- [x] Auth com email/senha (NextAuth.js + JWT)
- [x] CRUD de transações
- [ ] Categorias de gasto personalizáveis
- [ ] Dashboard com gráficos (pizza por categoria, barras evolução mensal)
- [ ] Análise IA dos gastos (Claude API via Server Action)
- [ ] Filtros por período e tipo
- [ ] Exportação CSV

## Decisões Técnicas
- **CRUD de Transações:** Funcionalidade construída utilizando Server Actions para mutação de dados garantindo a segurança de `userId` (Owner) baseada em cookies do NextAuth. Para a UI, optou-se pelos componentes do `shadcn/ui` (Tabela, Dialogos de Confirmação e Formulários). Adotou-se o React Hook Form em conjunto com Zod validando o `TransactionType`. Os valores monetários são inseridos e visualizados formatados em Reais (`Intl.NumberFormat`), mas convertidos e persistidos **sempre em Centavos (Inteiros)** no Postgres para contornar perdas de precisão em ponto flutuante.
- **Framework & Configurações Iniciais:** Next.js 14 App Router inicializado em um diretório não isolado (substituição no root folder), usando Tailwind CSS, TypeScript e App Router.
- **UI Components & Visualização de Dados:** Utilizaremos `shadcn/ui` para componentes prontos, mantendo toda a compatibilidade com Tailwind e a proposta de Server Components do App Router. Adições como `emoji-picker-react` e `react-colorful` foram feitas para o Modal de Criação de Categoria. Para os gráficos do dashboard principal, foi adotado o pacote de Charts do `shadcn/ui` que é um wrapper robusto para o `recharts` (Gráficos de Pizza e Barras). Manipulação de tempo e ranges de filtros utilizam `date-fns`.
- **ORM & Banco de Dados:** Prisma foi configurado com PostgreSQL; O schema definiu \`User\` relacionando-se com \`Transaction\` e \`Category\`. Valores monetários são salvos como centavos. O Schema contem `isDefault` para bloquear deleções de categorias sistêmicas. O ambiente pode ser populado via script no NodeJS que fará a geração via `npx prisma db seed` de múltiplos meses para o `matheus@teste.com`.
- **Integração com IA:** A análise financeira com insights gerados por IA utiliza a API do Claude via `@anthropic-ai/sdk`. Para proteger a segurança da secret key `ANTHROPIC_API_KEY`, toda a integração e as requisições ocorrem estritamente no backend usando **Server Actions** (`src/app/actions/ai.ts`). O retorno é processado e injetado na Client UI renderizado de forma segura com `react-markdown`.
- **UX & Robustez (Polimento):** O projeto implementou Empty States The fallback visual (como quando não há gráficos e lista the transação). Os formulários ganharam Toasters via Sonner. As requisições de mutação Server Action (Create, Update, Delete) agora estritamente capturam erros e retornam mensagens limpas no UI e com parse `instanceof z.ZodError`. 
### Schema Final do Prisma
```prisma
model User {
  id           String        @id @default(cuid())
  email        String        @unique
  password     String
  name         String?
  transactions Transaction[]
  categories   Category[]
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
}

model Transaction {
  id          String          @id @default(cuid())
  amount      Int             // valor em centavos
  type        TransactionType
  description String
  date        DateTime
  userId      String
  user        User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  categoryId  String
  category    Category        @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
}

model Category {
  id           String        @id @default(cuid())
  name         String
  color        String
  icon         String
  userId       String
  user         User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  transactions Transaction[]
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
}

enum TransactionType {
  INCOME
  EXPENSE
}
```
