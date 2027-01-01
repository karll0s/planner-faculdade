# 📚 UFC Planner

Planner acadêmico para organizar a vida na faculdade: matérias, grade de
horários, tarefas, notas e média geral — com conta própria e dados salvos na
nuvem (Firebase), sincronizando entre aparelhos.

**Site publicado:** https://karll0s.github.io/planner-faculdade/

> Feito pensando nos alunos da UFC (campus Crateús), mas funciona para
> qualquer curso: nome, curso, campus e semestre são editáveis no perfil.

## Funcionalidades

- **Conta com e-mail e senha** (Firebase Authentication) e dados por usuário
  no Firestore — cada pessoa só acessa os próprios dados.
- **Início (dashboard):** resumo com total de matérias, tarefas pendentes
  (com alerta de atrasadas), concluídas, média geral, **aulas de hoje** e
  próximas tarefas.
- **Matérias:** cadastro com código, professor, sala, cor e **vários horários
  por semana**; edição, exclusão (apaga as notas da matéria e desvincula as
  tarefas) e busca por nome, código ou professor.
- **Horários:** grade semanal visual com as aulas posicionadas por dia e hora,
  coluna do dia atual em destaque e legenda por cor.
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
- Interface responsiva (funciona no celular), em português, com navegação por
  teclado e salvamento automático.

## Tecnologias

- [React](https://react.dev/) 19 + [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/) (build e servidor de desenvolvimento)
- [Firebase](https://firebase.google.com/) Authentication + Cloud Firestore
- CSS puro (sem framework), com variáveis para temas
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

## Firebase

O projeto usa o Firebase `planner-ufc` (configuração pública em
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
