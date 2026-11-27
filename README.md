# 🍔 CodeBurger — Frontend

Aplicação web de uma hamburgueria: **landing page**, **cardápio**, **carrinho**, **checkout em etapas** (com ou sem conta), **acompanhamento de pedido em tempo real** e um **painel administrativo** completo.

Construída como SPA em **React + TypeScript**, consumindo a [CodeBurger API](../codeburger-api).

> A identidade visual da loja no app é **“Griddle Snack”**; o projeto/repositório chama-se CodeBurger.

---

## ✨ Funcionalidades

### Loja (cliente)
- **Landing page** com seções animadas (hero, sobre, cardápio, stories em carrossel infinito, avaliações).
- **Cardápio** agrupado por categoria, com busca visual, descrição e preço com desconto.
- **Página do produto** com galeria, ingredientes, avaliação média e seletor de quantidade.
- **Carrinho** persistente (localStorage) com ajuste de quantidade e remoção.
- **Checkout em 3 etapas** (Carrinho → Entrega → Pagamento) com _stepper_ e validação por etapa:
  - Endereço em campos separados, **telefone com máscara** e **troco** para pagamento em dinheiro.
  - **Checkout de convidado** (sem login) ou com conta.
- **Acompanhamento do pedido em tempo real** (_polling_) com linha do tempo animada por status.
- **Meus pedidos** (área logada) com filtro por abas (em andamento, concluídos, cancelados).
- **Autenticação** (login/cadastro) com feedback via _toasts_.

### Painel administrativo
- **Pedidos** em quadro _kanban_ com **drag-and-drop** de status.
- **Produtos**: CRUD com _upload_ de imagem, ofertas/descontos, ingredientes e descrição.
- **Categorias**, **páginas legais** (editor _rich text_) e **configurações da loja** (endereço, contato, horários, avaliações).
- Layout com _sidebar_ colapsável e rotas protegidas por papel (admin).

---

## 🛠️ Stack

| Área | Tecnologias |
|------|-------------|
| Core | **React 18**, **TypeScript**, **Vite** |
| Estilo | **Tailwind CSS**, class-variance-authority, tailwind-merge |
| Estado de servidor | **TanStack Query** (React Query) |
| Formulários | **React Hook Form** + **Zod** |
| UI / A11y | **Radix UI** (Dialog, Popover, Select, Tooltip…), Phosphor Icons |
| Animação | **Framer Motion**, **Embla Carousel** |
| Tabelas / DnD | TanStack Table, dnd-kit |
| Editor | TipTap |
| HTTP | Axios |
| Qualidade | **Biome** (lint + format) |

---

## 🚀 Começando

### Pré-requisitos
- Node.js 18+
- A [CodeBurger API](../codeburger-api) rodando (padrão em `http://localhost:3001`).

### Instalação
```bash
npm install
cp .env.example .env   # se existir; veja variáveis abaixo
npm run dev
```
App disponível em `http://localhost:5173`.

### Variáveis de ambiente
| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `VITE_API_URL` | URL base da API | `http://localhost:3001` |

### Scripts
| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Ambiente de desenvolvimento |
| `npm run build` | Type-check + build de produção |
| `npm run preview` | Servir o build localmente |
| `npm run lint` | Lint com Biome |
| `npm run format` | Formatar com Biome |

---

## 🗂️ Estrutura

```
src/
├── components/
│   ├── layout/      # Header, Navbar, AdminLayout, guards de rota
│   ├── sections/    # Seções da landing (Hero, Menu, Story, Deals…)
│   └── ui/          # Design system (Button, Dialog, Select, Stepper…)
├── contexts/        # Auth, Cart, Toast
├── hooks/           # React Query (produtos, pedidos, settings, reviews…)
├── pages/           # Rotas (Home, Checkout, OrderTracking, Admin/*)
├── schemas/         # Schemas Zod
└── lib/             # axios, query client, utils
```

### Decisões de arquitetura
- **React Query** como fonte única do estado de servidor (cache, _refetch_, _optimistic updates_ no admin).
- **Contextos enxutos** apenas para estado de cliente (sessão, carrinho, toasts).
- **UI acessível** sobre Radix, encapsulada num _design system_ próprio em `components/ui`.
- Pedido de acompanhamento atualiza sozinho via `refetchInterval` (tempo real sem WebSocket).

---

## 🔗 Projetos relacionados
- [CodeBurger API](../codeburger-api) — backend (Node + Express + PostgreSQL + MongoDB).
