# Painel de Vida

Aplicativo pessoal para organizar direção, planejamento, rotina, tarefas e evolução.

**Tecnologias:** React 18, TypeScript, Vite, React Router e Firebase Authentication/Cloud Firestore.

## Requisitos

- Node.js 18 ou superior
- npm
- Projeto Firebase com Authentication (e-mail/senha) e Cloud Firestore habilitados

## Configuração local

1. Clone o repositório e instale as dependências:

```bash
git clone <url-do-repositorio>
cd painel-de-vida
npm install
```

2. Crie um app Web no console do Firebase e copie as credenciais para um arquivo `.env` na raiz:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

3. Ative o provedor de autenticação por e-mail/senha e crie o banco Cloud Firestore.

4. Revise o arquivo `firestore.rules` e publique as regras no projeto Firebase correto. **Não substitua essas regras por regras permissivas ou por exemplos antigos.** As regras atuais verificam a propriedade dos documentos pelo UID autenticado; a coleção `rotinas` usa o UID como ID do documento.

5. Se for usar Firebase CLI para deploy, configure o alias do projeto no arquivo `.firebaserc` com o ID real do seu projeto. O valor de exemplo não é um projeto válido.

## Desenvolvimento e validação

```bash
npm run dev
npm run build
```

O comando de build executa primeiro a checagem TypeScript e depois gera os arquivos de produção do Vite.

## Deploy

O deploy depende de credenciais e do projeto Firebase/Vercel configurados no ambiente. Antes de publicar regras ou hosting, confirme que o projeto selecionado é o correto. Não faça deploy de regras sem revisar o impacto sobre os dados existentes.

## Estrutura atual

- `src/pages`: telas da Central, Hoje, Planejamento, Rotina, Experiências, Evolução e Espaço Pessoal.
- `src/components`: componentes compartilhados de navegação, tarefas, revisão e formulários.
- `src/hooks`: acesso e sincronização dos dados do Firestore.
- `src/context`: estado de autenticação.
- `src/styles/globals.css`: estilos e tokens visuais.
- `firestore.rules`: regras de segurança do banco.

## Coleções utilizadas

Entre as coleções utilizadas pelo aplicativo estão `tasks`, `goals`, `projects`, `direction`, `daily_logs`, `evolution_config`, `ideas`, `distractions`, `discarded` e `pages`. A rotina é armazenada em `rotinas/{uid}`.

Os documentos das coleções de usuário devem conter `userId` igual ao UID do proprietário. Consulte o código e as regras antes de criar novas coleções ou alterar o formato dos documentos.

## Segurança e dados

- Nunca versione o arquivo `.env` nem credenciais privadas.
- Não altere a estrutura dos documentos existentes sem estratégia de migração.
- Não publique regras do Firestore sem validar o projeto Firebase de destino.
- Faça alterações de dados de forma compatível com os registros já existentes.
