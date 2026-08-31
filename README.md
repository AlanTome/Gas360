# Sistema de Vendas e Registro Mensal — Paulinho do Gás

Sistema de gestão para uma distribuidora de gás: vendas, estoque, clientes, compras, financeiro e controle de usuários, numa aplicação web própria.

## Funcionalidades

- **Vendas** — carrinho com múltiplos produtos, cliente opcional (com busca por nome ou telefone), forma de pagamento, cancelamento
- **Clientes** — cadastro com telefone e CPF formatados automaticamente
- **Produtos e Estoque** — controle de estoque por produto, ajustes manuais de entrada/saída, alerta de estoque baixo
- **Compras** — registro de reposição de estoque junto a fornecedores
- **Financeiro e Relatórios** — faturamento, custo, lucro, despesas, vendas por produto e por forma de pagamento, versão para impressão
- **Despesas** — registro e histórico de gastos
- **Usuários e Permissões** — papéis com controle granular do que cada pessoa pode ver e fazer no sistema
- **Auditoria** — histórico de quem fez o quê, e quando
- **Segurança** — bloqueio de login após tentativas incorretas repetidas, sessão revogada automaticamente ao trocar a senha
- **Modo claro/escuro**

## Tecnologias

- [Next.js](https://nextjs.org) 16 (App Router, Server Actions) + React 19 + TypeScript
- [Drizzle ORM](https://orm.drizzle.team) + PostgreSQL
- Tailwind CSS + [Base UI](https://base-ui.com)
- Docker / Docker Compose
- Vitest + React Testing Library

## Rodando localmente

Pré-requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop) instalado.

```bash
cp .env.example .env
# edite o .env com suas próprias credenciais (senha do banco, SESSION_SECRET,
# e o e-mail/senha do primeiro usuário administrador)

docker compose up -d
docker compose exec app npm run db:migrate
docker compose exec app npm run db:seed
```

Acesse [http://localhost:3000](http://localhost:3000) e entre com as credenciais definidas em `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

## Scripts úteis

| Comando | O que faz |
| --- | --- |
| `docker compose exec app npm run test` | Roda os testes automatizados |
| `docker compose exec app npm run lint` | Checa estilo e erros de código |
| `docker compose exec app npx tsc --noEmit` | Checa os tipos TypeScript |
| `docker compose run --rm app npm run build` | Gera o build de produção |
| `./scripts/backup-db.sh` | Gera um backup comprimido do banco em `./backups` |
| `./scripts/restore-db.sh <arquivo>` | Restaura um backup (com confirmação) |

## Projeto privado

Este é um sistema de uso interno — não é software livre para redistribuição.
