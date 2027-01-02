# 📚 Planner Universitário

![licença](https://img.shields.io/badge/licença-MIT-0A1226?style=flat-square&labelColor=060A14&color=2DD4BF) ![stack](https://img.shields.io/badge/stack-React%20%2B%20Firebase-0A1226?style=flat-square&labelColor=060A14&color=2DD4BF)

Planner acadêmico para organizar a vida na faculdade: matérias, grade de
horários, tarefas, notas e média geral — com conta própria e dados salvos na
nuvem (Firebase), sincronizando entre aparelhos.

**Site publicado:** https://karll0s.github.io/planner-universitario/

**App Android (APK):** [baixar o Planner Universitário para Android](https://github.com/karll0s/planner-universitario/releases/download/android/planner-universitario.apk)

> Feito para qualquer curso e universidade: nome, curso, campus e
> semestre são editáveis no perfil.

## Screenshots

<p align="center">
  <img src="docs/screenshots/planner-inicio.png" width="240" alt="Tela inicial">
  <img src="docs/screenshots/planner-horarios.png" width="240" alt="Tela de horários">
  <img src="docs/screenshots/planner-tarefas.png" width="240" alt="Tela de tarefas">
</p>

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
- **App Android:** o mesmo app empacotado com Capacitor, com APK
  compilado pelo GitHub Actions ao rodar o workflow manualmente ou
  publicar uma tag `v*` (veja [Android (APK)](#android-apk)).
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
- [Capacitor](https://capacitorjs.com/) para o app Android (APK)
- CSS puro (sem framework), com variáveis para temas
- GitHub Actions + GitHub Pages para publicação automática

## Como rodar localmente

Pré-requisitos: Node.js 20+ e npm para o site; para compilar/sincronizar o
app Android com Capacitor, Node.js 24 (é o que o CI usa).

```bash
git clone https://github.com/karll0s/planner-universitario.git
cd planner-universitario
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
npm run preview  # pré-visualiza o build (em /planner-universitario/)
```

## Publicação (deploy)

Todo push na branch `main` dispara o workflow
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que roda o
lint, gera o build e publica no **GitHub Pages**. Como o Pages não conhece as
rotas do React Router, o workflow copia o `index.html` para `404.html`, então
links diretos como `/planner-universitario/tarefas` também funcionam.

## Android (APK)

O planner também é um app Android de verdade, empacotado com
[Capacitor](https://capacitorjs.com/) a partir do mesmo código React.

**[Baixar o APK](https://github.com/karll0s/planner-universitario/releases/download/android/planner-universitario.apk)**
— é só instalar no celular e entrar com a mesma conta do site; os dados
ficam no Firebase e sincronizam entre os aparelhos.

O APK é compilado pelo workflow
[`.github/workflows/android.yml`](.github/workflows/android.yml) e
publicado na release fixa
[`android`](https://github.com/karll0s/planner-universitario/releases/tag/android).
Ao abrir, o app confere se saiu uma versão nova nessa release e, se
tiver, mostra um aviso "Nova versão disponível" com botão para baixar
o APK atualizado (na web isso não acontece: o site já é sempre a
versão mais recente). Ele é assinado com a chave de debug do CI, então ao
atualizar pode ser preciso desinstalar o app antes de instalar a versão
nova (os dados não se perdem: é só entrar de novo). Assinatura de release
e Play Store ficam para depois.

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
planner-universitario/
├── .github/workflows/              # CI: deploy (Pages) + android (APK)
├── capacitor.config.json           # configuração do app Android
├── firestore.rules                # regras de segurança do Firestore
├── scripts/generate-icons.mjs     # gera os ícones do app/PWA
├── docs/screenshots/              # prints usados neste README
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
