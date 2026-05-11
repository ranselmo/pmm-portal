# 📊 PMM Portal – Product Maturity Model

Portal web para avaliação de maturidade de produtos digitais do Fluxo PJ, baseado no **Modelo de Maturidade de Produtos v1.0** da Arquitetura de Soluções.

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?logo=vite)
![Recharts](https://img.shields.io/badge/Recharts-2.12-22B5BF)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Funcionalidades

### 🔐 Autenticação
- Login com e-mail e senha
- Perfis: **Administrador** e **Avaliador**
- Sessão persistida no navegador

### 👥 Gestão de Usuários *(admin)*
- Cadastro, edição e ativação/desativação de usuários
- Controle de perfil por usuário

### 📦 Gestão de Produtos *(admin)*
- Cadastro completo: nome, comunidade, tier, responsável, descrição
- Ativar/desativar produtos
- Visualização do score da última avaliação em cada card

### 🔐 Controle de Acessos N:N *(admin)*
- Matriz visual usuário × produto
- Dois papéis: **Avaliador** (cria avaliações) e **Visualizador** (só consulta)
- Conceder, revogar e alterar papel diretamente na matriz ou na lista

### 📋 Avaliações de Maturidade
- Wizard em 3 passos: Importância → Critérios → Revisão/Envio
- 9 pilares com 57 critérios baseados no modelo oficial
- Autosave do rascunho a cada interação
- Histórico completo de avaliações por produto
- Múltiplas avaliações por produto e por avaliador

### 📊 Resultados e Visualizações
- Score geral com anel animado e nível N1–N5
- Cards de Business Fit, Technical Fit e Operational Fit
- Gráfico Radar: Score × Importância × Meta por pilar
- Gráfico de Barras: Prioridade por pilar
- Tabela detalhada com todos os cálculos da planilha original
- Barras de score por pilar com cor por nível de maturidade

### 📝 Log de Auditoria *(admin)*
- Rastreamento de todas as ações: criar, editar, conceder acesso, submeter avaliação

### 💾 Persistência
- Todos os dados salvos em `localStorage` — sem necessidade de backend

---

## 🧮 Modelo de Cálculo

Replica exatamente as fórmulas da planilha Excel original:

| Campo | Fórmula |
|---|---|
| Média Critérios(P) | `MÉDIA(notas dos critérios do pilar P)` |
| Gap Importância(P) | `Importância(P) − Média Critérios(P)` |
| Prioridade(P) | `Gap Importância(P) × Importância(P)` |
| Gap Meta(P) | `Meta(P) − Média Critérios(P)` |
| Gap Imp. Ajustado | `MAX(0, Gap Importância(P))` |
| Gap Meta Ajustado | `MAX(0, Gap Meta(P))` |
| Business Fit(P) | `Gap Meta Adj(P) × %BusinessFit(P)` |
| Technical Fit(P) | `Gap Meta Adj(P) × %TechnicalFit(P)` |
| Operational Fit(P) | `Gap Meta Adj(P) × %OperationalFit(P)` |
| Score BF/TF/OF | `Σ(Fit(P) × Peso(P))` |

### Níveis de Maturidade
| Nível | Intervalo |
|---|---|
| N1 | [1, 2) |
| N2 | [2, 3) |
| N3 | [3, 4) |
| N4 | [4, 5) |
| N5 | = 5 |

### Os 9 Pilares

| Id | Pilar | Peso | Meta | Business Fit | Technical Fit | Operational Fit |
|---|---|---|---|---|---|---|
| Neg | Estratégia & Negócio | 15% | 5,00 | 100% | 0% | 0% |
| Prod | Funcional & Produto | 10% | 4,50 | 100% | 0% | 0% |
| Arq | Arquitetura & Integração | 10% | 4,00 | 20% | 80% | 0% |
| Eng | Engenharia | 15% | 4,50 | 0% | 100% | 0% |
| Seg | Segurança & Compliance | 15% | 4,50 | 0% | 50% | 50% |
| Obs | Observabilidade & SRE | 10% | 4,50 | 0% | 30% | 70% |
| IA | IA Readiness & Dados | 14% | 3,50 | 20% | 40% | 40% |
| DevOps | Entrega & DevOps | 7% | 3,00 | 0% | 50% | 50% |
| FinOps | FinOps | 4% | 2,00 | 20% | 40% | 40% |

---

## 🚀 Como rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18 ou superior
- npm 9+ (já vem com o Node)

### Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/SEU_USUARIO/pmm-portal.git
cd pmm-portal

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse em **http://localhost:5173**

### Build para produção

```bash
npm run build
# A pasta dist/ contém os arquivos estáticos prontos para deploy
```

### Preview do build

```bash
npm run preview
```

---

## 🌐 Deploy (GitHub Pages)

```bash
# 1. Instale o pacote de deploy
npm install --save-dev gh-pages

# 2. Adicione ao package.json em "scripts":
#    "deploy": "gh-pages -d dist"

# 3. Configure a base no vite.config.js:
#    base: '/pmm-portal/'

# 4. Faça o deploy
npm run build && npm run deploy
```

Ou use [Vercel](https://vercel.com) / [Netlify](https://netlify.com) com zero configuração — basta importar o repositório.

---

## 🔑 Credenciais padrão

| E-mail | Senha | Perfil |
|---|---|---|
| admin@empresa.com | admin123 | Administrador |

> ⚠️ Dados armazenados em `localStorage`. Em produção, substitua por um backend real com autenticação segura (JWT + bcrypt).

---

## 🗂 Estrutura do Projeto

```
pmm-portal/
├── index.html          # Entry point HTML
├── vite.config.js      # Configuração do Vite
├── package.json
├── .gitignore
├── .eslintrc.cjs
└── src/
    ├── main.jsx        # Bootstrap React
    └── App.jsx         # Aplicação completa (single-file architecture)
```

---

## 🛠 Stack

| Tecnologia | Versão | Uso |
|---|---|---|
| React | 18.3 | UI e estado |
| Vite | 5.3 | Build e dev server |
| Recharts | 2.12 | Gráficos (Radar, BarChart) |
| localStorage | — | Persistência de dados |

---

## 📄 Licença

MIT © 2026 – Arquitetura de Soluções · Fluxo PJ
