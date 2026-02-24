---
trigger: always_on
---

- Sempre usar Server Actions pra mutações no banco
- Validar inputs com Zod antes de qualquer operação
- Valores monetários em centavos (integer) no banco — nunca float
- Todas as queries Prisma filtram por userId (nunca expor dados de outro usuário)
- Componentes de UI com shadcn/ui
- Ao criar nova funcionalidade, atualizar o PROJECT.md
- Ao tomar uma decisão técnica relevante, documentar no PROJECT.md