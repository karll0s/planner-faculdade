# 📚 Planner Universitário

Planner acadêmico para organizar a vida na faculdade: matérias, grade de
horários, tarefas, notas e média geral — com conta própria e dados salvos na
nuvem (Firebase), sincronizando entre aparelhos.

**Site publicado:** https://karll0s.github.io/planner-faculdade/

> Feito para qualquer curso e universidade: nome, curso, campus e
> semestre são editáveis no perfil.

## Funcionalidades

- **Conta com e-mail e senha** (Firebase Authentication) e dados por usuário
  no Firestore — cada pessoa só acessa os próprios dados.
- **Início (dashboard):** o dia primeiro — **aulas de hoje**, alerta de
  tarefas atrasadas, próximas tarefas e atalhos para criar tarefa/matéria;
  as estatísticas (matérias, pendentes, concluídas e média geral) vêm depois.
- **Matérias:** cadastro com código, professor, sala, cor e **vários horários
  por semana**; edição, exclusão (apaga as notas da matéria e desvincula as
  tarefas) e busca por nome, código ou professor.
- **Horários:** grade semanal visual no desktop (dia atual em destaque) e,
  no celular, visão por dia com seletor de dias e lista de aulas — sem
  rolagem horizontal.
- **Tarefas:** título, descrição, matéria, prazo e prioridade; concluir com um
  clique, editar, excluir com confirmação, filtros (todas, pendentes,
  concluídas, atrasadas), filtro por prioridade, busca e ordenação por prazo.
- **Notas:** avaliações com valor (0–10) e peso por matéria, média ponderada,
  situação (aprovado ≥ 7, recuperação ≥ 4, reprovado abaixo disso), média
  geral e edição/exclusão de avaliações.
- **Perfil:** nome, curso, campus e semestre.
- **Configurações:** tema escuro, claro ou automático (segue o sistema), cor
  de destaque, primeiro dia da semana, formato de hora (24h/12h), intervalo
  da grade de horários e modo compacto.
- **Mobile-first:** navegação inferior fixa no celular (Início, Horários,
  Tarefas, Matérias e "Mais" com Notas, Perfil e Configurações), alvos de
  toque grandes, formulários em uma coluna e respeito às áreas seguras do
  aparelho. Dá para **adicionar à tela inicial** como app (manifest PWA).
  No desktop, a barra lateral continua. Interface em português, com
  navegação por teclado e salvamento automático.

## Tecnologias

- [React](https://react.dev/) 19 + [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/) (build e servidor de desenvolvimento)
- [Firebase](https://firebase.google.com/) Authentication + Cloud Firestore
- CSS puro (sem framework), com variáveis para temas
- [Capacitor](https://capacitorjs.com/) para o app Android (APK)
- GitHub Actions + GitHub Pages para publicação automática

## Como rodar localmente

Pré-requisitos: Node.js 20+ e npm.

```bash
git clone https://github.com/karll0s/planner-faculdade.git
cd planner-faculdade
npm install
npm run dev
```

Depois abra o endereço que o Vite mostrar (geralmente
http://localhost:5173). O login funciona localmente porque `localhost` já é um
domínio autorizado no Firebase.

Outros comandos:

```bash
npm run lint     # verifica o código com ESLint
npm run build    # gera a versão de produção em dist/
npm run preview  # pré-visualiza o build (em /planner-faculdade/)
```

## Publicação (deploy)

Todo push na branch `main` dispara o workflow
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que roda o
lint, gera o build e publica no **GitHub Pages**. Como o Pages não conhece as
rotas do React Router, o workflow copia o `index.html` para `404.html`, então
links diretos como `/planner-faculdade/tarefas` também funcionam.

## App Android (APK)

O mesmo app também roda como aplicativo Android, empacotado com
[Capacitor](https://capacitorjs.com/) (`io.github.karll0s.planner`) — mesma
conta e mesmos dados do site.

**Download:** [planner-universitario.apk](https://github.com/karll0s/planner-faculdade/releases/download/android/planner-universitario.apk)
(release `android`, atualizada a cada compilação no GitHub Actions).

Para instalar: baixe o APK no celular, abra o arquivo e permita a
instalação de apps desconhecidos quando o Android pedir (é o aviso padrão
para apps fora da Play Store).

> **Assinatura:** por enquanto o APK é assinado com a chave de debug do CI,
> que muda a cada compilação. Por isso, ao atualizar para um APK novo, pode
> ser necessário desinstalar o app antes de instalar a versão nova — sem
> perda: os dados ficam no Firebase, é só entrar de novo com e-mail e
> senha. Assinatura de release (e Play Store) é um passo futuro.

A compilação roda no workflow `.github/workflows/android.yml` (manual, em
Actions → Android (APK) → Run workflow, ou ao publicar uma tag `v*`): ele
gera o build web com base `/` (`npm run build:android`), cria a pasta
`android/` com `cap add android` (ela não fica no repositório), gera os
ícones a partir de `public/favicon.svg` e publica o APK na release
`android`.

## Firebase

O projeto usa o Firebase `meu-planner-universitario` (configuração pública em
[`src/firebase/config.js`](src/firebase/config.js) — a `apiKey` de um app web
não é segredo; a proteção vem das regras e dos domínios autorizados).

Para o site publicado funcionar por completo, duas configurações no
[console do Firebase](https://console.firebase.google.com/) são necessárias:

1. **Domínio autorizado:** Authentication → Configurações → Domínios
   autorizados → adicionar `karll0s.github.io`. Sem isso, o login no site
   publicado é recusado (`auth/unauthorized-domain`).
2. **Regras do Firestore:** publique o arquivo
   [`firestore.rules`](firestore.rules) deste repositório
   (`firebase deploy --only firestore:rules` ou cole o conteúdo em
   Firestore → Regras). Elas garantem que cada usuário só lê e escreve o
   próprio documento `users/{uid}`.

Os dados de cada conta ficam em um único documento `users/{uid}` com
`perfil`, `materias`, `tarefas`, `notas` e `configuracoes`.

## Estrutura do projeto

```
planner-faculdade/
├── .github/workflows/deploy.yml   # CI: lint + build + GitHub Pages
├── firestore.rules                # regras de segurança do Firestore
├── index.html                     # página base (pt-BR)
├── public/favicon.svg
└── src/
    ├── App.jsx                    # rotas (páginas com lazy loading)
    ├── main.jsx
    ├── index.css                  # estilos e temas
    ├── components/                # Header, Sidebar, layout, cards
    ├── context/                   # Auth, Planner (dados) e Settings
    ├── firebase/                  # config, auth e Firestore
    └── pages/                     # Home, Schedule, Subjects, Tasks,
                                   # Grades, Profile, Settings,
                                   # Login, Register
```

## Licença

[MIT](LICENSE) © Karllos Gabriel
