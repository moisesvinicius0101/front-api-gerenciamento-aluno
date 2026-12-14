
<div align="center">

# 🎓 EduGest

**Gestão acadêmica simples e organizada.**

Interface web para cadastrar alunos, organizar cursos e acompanhar tudo em um só lugar.

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?logo=reactrouter&logoColor=white)
![Google Login](https://img.shields.io/badge/Login_com_Google-4285F4?logo=google&logoColor=white)
 
</div>

## 📑 Sumário

- [Sobre o projeto](#-sobre-o-projeto)
- [Telas](#-telas)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Estrutura do projeto](#-estrutura-do-projeto)
- [Como rodar](#-como-rodar)
- [Login com Google](#-login-com-google)
- [Como a autenticação funciona](#-como-a-autenticação-funciona)
- [Papéis e permissões](#-papéis-e-permissões)
- [Scripts](#-scripts)
- [Backend](#-backend)
- [Autor](#-autor)

## 💡 Sobre o projeto

O **EduGest** é o frontend de um sistema de gerenciamento de alunos e cursos. Ele consome uma API REST feita com FastAPI e separa o acesso em dois perfis:

- **Usuário**: cria a conta, entra e consulta os cursos disponíveis.
- **Administrador**: gerencia cursos e estudantes.

O fluxo de matrícula é simples: a pessoa cria a conta, vê os cursos disponíveis e informa ao administrador o e-mail e o curso desejado. O administrador cadastra o estudante e o matricula.

## 🖼 Telas

### Tela inicial


<img src="docs/screenshots/img-home.png" alt="EduGest - tela principal" width="800">

<img src="docs/screenshots/img-register.png" alt="EduGest - tela principal" width="800">

### Área do usuário

<img src="docs/screenshots/page-user.png" alt="Área do usuário" width="800">


Usuários consultam o perfil e os cursos disponíveis (somente leitura).

### Área do administrador

| Painel | Cursos |
|:---:|:---:|
| <img src="docs/screenshots/page-admin.png" alt="Painel do administrador" width="400"> | <img src="docs/screenshots/page-admin-cursos.png" alt="Gerenciar cursos" width="400"> |
| Visão geral | Criar, editar e remover cursos |

| Estudantes |
|:---:|
| <img src="docs/screenshots/page-admin-aluno.png" alt="Gerenciar estudantes" width="400"> |
| Cadastrar e matricular estudantes |
## ✨ Funcionalidades

- 🔐 Login e cadastro com **e-mail e senha**
- 🔑 Login com **Google** em um clique
- 👤 Página de **perfil** com os dados da conta
- 📚 **Catálogo** de cursos disponíveis
- 🛡 **Rotas protegidas**: só entra quem está logado
- 👑 **Área restrita** para administradores (cursos, estudantes e painel)
- ⏳ **Sessão persistente**: o login continua ao recarregar a página
- 🚪 **Logout automático** quando o token expira
- 💬 Mensagens de erro claras, inclusive para falhas de conexão e validação (422)
- ✅ Formulários com validação em tempo real, checklist de senha forte e bloqueio de provedores temporários conhecidos
- 🔄 Botões com estado de carregamento e notificações de sucesso/erro

## 🛠 Tecnologias

| Categoria | Tecnologia |
|---|---|
| Biblioteca de interface | React |
| Build e servidor de desenvolvimento | Vite |
| Rotas | React Router |
| Login com Google | `@react-oauth/google` |
| Formulários | `react-hook-form` |
| Validação | `zod` + `@hookform/resolvers` |
| Requisições | `fetch` nativo, com cliente próprio em `src/api.js` |
| Estilo | CSS puro |
| Qualidade de código | ESLint |

## 📁 Estrutura do projeto

```
front-api-gerenciamento-aluno/
├── public/
├── docs/
│   └── screenshots/        # prints usados neste README
├── src/
│   ├── components/
│   │   ├── AdminRoute.jsx  # bloqueia rotas de administrador
│   │   ├── GoogleButton.jsx
│   │   ├── Layout.jsx      # menu lateral e estrutura das páginas
│   │   ├── Spinner.jsx     # indicador de carregamento dos formulários
│   │   └── ui.jsx          # componentes reutilizáveis (ícones, toasts)
│   ├── schemas/
│   │   └── forms.js        # validações dos formulários com Zod
│   ├── pages/
│   │   ├── Auth.jsx        # login e cadastro
│   │   ├── Catalog.jsx     # cursos disponíveis
│   │   ├── Courses.jsx     # gerenciar cursos (admin)
│   │   ├── Dashboard.jsx   # painel (admin)
│   │   ├── Profile.jsx     # perfil do usuário
│   │   └── Students.jsx    # gerenciar estudantes (admin)
│   ├── api.js              # cliente da API (token, erros, rotas)
│   ├── auth.jsx            # contexto de autenticação (useAuth)
│   ├── App.jsx             # definição das rotas
│   ├── main.jsx            # ponto de entrada e providers
│   └── index.css           # estilos globais
├── .env.example            # modelo das variáveis de ambiente
├── index.html
├── package.json
└── vite.config.js
```

## 🚀 Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS)
- Git
- O **backend** rodando (veja a seção [Backend](#-backend))

### 1. Clonar o repositório

```bash
git clone https://github.com/moisesvinicius0101/front-api-gerenciamento-aluno.git
cd front-api-gerenciamento-aluno
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Copie o modelo:

```bash
# Windows
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

Preencha o `.env`:

```env
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
```

| Variável | Descrição | Obrigatória |
|---|---|:---:|
| `VITE_API_URL` | Endereço da API. Se ficar vazia, usa `http://localhost:8000` | Não |
| `VITE_GOOGLE_CLIENT_ID` | Client ID do Google, usado no botão de login | Para o login com Google |

> ℹ️ O Vite só lê o `.env` ao iniciar. Se mudar algum valor, **pare e rode `npm run dev` de novo**.
>
> ⚠️ Nunca faça commit do `.env`. Ele já está no `.gitignore`.

### 4. Iniciar o projeto

```bash
npm run dev
```

Abra **http://localhost:5173**.

## 🔑 Login com Google

O botão "Continuar com o Google" envia a credencial para o backend (`POST /auth/google`), que valida o token e devolve o acesso do sistema. Contas criadas pelo Google começam como **usuário**: o Google nunca cria administradores.

### Configuração no Google Cloud

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/) e crie um projeto.
2. Configure a **tela de consentimento OAuth** (tipo "Externo") e adicione seu e-mail como usuário de teste.
3. Vá em **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**.
4. Tipo de aplicativo: **Aplicativo da Web**.
5. Em **Origens JavaScript autorizadas**, adicione `http://localhost:5173`.
6. Copie o **Client ID** para o `.env` do frontend (`VITE_GOOGLE_CLIENT_ID`).

> O Client ID não é um segredo, mas o **client secret** nunca deve ir para o frontend. Este projeto não precisa dele.

O backend precisa usar **o mesmo Client ID** na variável `GOOGLE_CLIENT_ID`. Se os valores forem diferentes, o login retorna "Token inválido".

## 🔐 Como a autenticação funciona

```
Login (e-mail/senha ou Google)
        ↓
Backend devolve um token JWT
        ↓
Token salvo no navegador (localStorage)
        ↓
Cada requisição envia  Authorization: Bearer <token>
        ↓
Se a API responder 401 → token removido e usuário deslogado
```

- O contexto `AuthProvider` (`src/auth.jsx`) guarda o usuário e expõe `login`, `loginWithGoogle`, `register` e `logout` pelo hook `useAuth()`.
- Ao carregar a página, o app usa o token salvo para buscar o usuário em `/auth/me`.
- O cliente `src/api.js` anexa o token automaticamente e traduz os erros da API em mensagens legíveis.

## 👥 Papéis e permissões

| Recurso | Visitante | Usuário | Administrador |
|---|:---:|:---:|:---:|
| Login e cadastro | ✅ | ✅ | ✅ |
| Perfil | ❌ | ✅ | ✅ |
| Ver cursos disponíveis | ❌ | ✅ | ✅ |
| Gerenciar cursos | ❌ | ❌ | ✅ |
| Gerenciar estudantes | ❌ | ❌ | ✅ |

Todo cadastro novo, inclusive pelo Google, começa como **usuário**. A promoção para administrador é feita no banco de dados do backend (veja o README do backend).

## 📜 Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção na pasta `dist` |
| `npm run preview` | Testa localmente a versão de produção |
| `npm run lint` | Verifica o código com o ESLint |

## 🔌 Backend

Este projeto é o frontend de uma API feita com **FastAPI**, SQLAlchemy e JWT.

👉 **[Repositório do backend](https://github.com/moisesvinicius0101/api-gerenciamento-estudantes)**

Suba o backend primeiro (por padrão em `http://localhost:8000`) e depois o frontend. Se o frontend mostrar "Não foi possível conectar ao servidor", confira se a API está no ar e se o `VITE_API_URL` está certo.

## 👤 Autor

**Moisés Vinícius**
GitHub: [@moisesvinicius0101](https://github.com/moisesvinicius0101)
