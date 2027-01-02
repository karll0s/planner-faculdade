# Planner Universitário

Meu app para organizar a vida na faculdade: matérias, grade de horários,
tarefas, notas e média geral em um só lugar, com conta própria e dados
salvos na nuvem (Firebase), sincronizando entre o site e o celular.

**Usar agora:** https://karll0s.github.io/planner-universitario/

**App Android (APK):** [baixar o Planner Universitário para Android](https://github.com/karll0s/planner-universitario/releases/download/android/planner-universitario.apk)

Fiz o app para o meu curso, mas ele serve para qualquer curso e
universidade: nome, curso, campus e semestre são editáveis no perfil.

## Screenshots

<p align="center">
  <img src="docs/screenshots/planner-inicio.png" width="240" alt="Tela inicial">
  <img src="docs/screenshots/planner-horarios.png" width="240" alt="Tela de horários">
  <img src="docs/screenshots/planner-tarefas.png" width="240" alt="Tela de tarefas">
</p>

## Funcionalidades

- **Conta com e-mail e senha** (Firebase Authentication) e dados por usuário
  no Firestore — cada pessoa só acessa os próprios dados (veja
  [Segurança](#segurança-e-regras-do-firestore)).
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
- **Configurações:** tema escuro, claro ou automático (segue o sistema),
  primeiro dia da semana, formato de hora (24h/12h), intervalo da grade de
  horários e modo compacto. A cor de destaque é fixa (teal da minha
  identidade visual), sem opção de trocar.
- **Mobile-first:** navegação inferior fixa no celular (Início, Horários,
  Tarefas, Matérias e "Mais" com Notas, Perfil e Configurações), alvos de
  toque grandes, formulários em uma coluna e respeito às áreas seguras do
  aparelho. Dá para **adicionar à tela inicial** como app (manifest PWA com
  ícones PNG). No desktop, a barra lateral continua. Interface em
  português, com navegação por teclado e salvamento automático.
- **App Android:** o mesmo app empacotado com Capacitor, com aviso de nova
  versão ao abrir (veja [Android (APK)](#android-apk)).

## Tecnologias

- [React](https://react.dev/) 19 + [React Router](https://reactrouter.com/) 7
- [Vite](https://vite.dev/) 8 (build e servidor de desenvolvimento)
- [Firebase](https://firebase.google.com/) 13 — Authentication + Cloud Firestore
- [Capacitor](https://capacitorjs.com/) 9 para o app Android (APK)
- CSS puro (sem framework), com variáveis para os temas claro/escuro
- GitHub Actions + GitHub Pages para publicação automática
- Dependabot semanal para manter as dependências em dia

## Arquitetura

É uma SPA (single-page application) sem backend próprio: o navegador (ou o
app Android) fala direto com o Firebase. O estado global fica em três
contextos React:

- **`AuthContext`** — sessão do Firebase Authentication (login, cadastro,
  logout e o usuário atual).
- **`PlannerContext`** — os dados do usuário (perfil, matérias, tarefas,
  notas e configurações). Ele escuta o documento no Firestore com
  `onSnapshot`, então uma mudança feita em outro aparelho aparece na hora;
  e salva de volta automaticamente, com uma trava para não entrar em loop
  de salvar → snapshot → salvar sem mudança real.
- **`SettingsContext`** — aplica tema (escuro/claro/automático) e modo
  compacto no documento.

As páginas são carregadas com lazy loading (`src/pages/`), as rotas
protegidas exigem login (`ProtectedRoute`) e o mesmo código gera três
entregas: o site no GitHub Pages (base `/planner-universitario/`), o PWA
instalável e o APK Android (build com `CAPACITOR=1`, assets na raiz).

## Estrutura de dados

Cada conta tem **um único documento** `users/{uid}` no Firestore:

| Campo | Conteúdo |
|---|---|
| `perfil` | `nome`, `curso`, `campus`, `semestre` |
| `materias` | lista com `id`, `nome`, `codigo`, `professor`, `sala`, `cor` e `horarios` (cada um com `dia`, `inicio` e `fim`) |
| `tarefas` | lista com `id`, `nome`, `descricao`, `materiaId`, `data` (prazo), `prioridade` e `concluida` |
| `notas` | lista com `id`, `materiaId`, `nome`, `valor` (0–10) e `peso` |
| `configuracoes` | `tema`, `primeiroDiaSemana`, `formatoHora`, `horaInicio`, `horaFim`, `modoCompacto` |

As médias são calculadas no cliente a partir de `notas` (média ponderada
por peso), não ficam salvas no banco.

## Segurança e regras do Firestore

As regras em [`firestore.rules`](firestore.rules) são simples e fechadas:
um usuário autenticado só lê e escreve o **próprio** documento
`users/{uid}`, e qualquer outro caminho é negado. A `apiKey` do Firebase
que aparece em [`src/firebase/config.js`](src/firebase/config.js) é a
configuração pública de um app web — ela identifica o projeto, não é um
segredo; a proteção real vem dessas regras e dos domínios autorizados no
Authentication.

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
npm test         # testes automatizados (Vitest): cálculos de notas/médias
npm run lint     # verifica o código com ESLint
npm run build    # gera a versão de produção em dist/
npm run preview  # pré-visualiza o build (em /planner-universitario/)
```

## Usar com o seu próprio Firebase

O app publicado usa o meu projeto Firebase (`meu-planner-universitario`).
Para rodar a sua própria cópia, com os seus dados separados:

1. Crie um projeto no [console do Firebase](https://console.firebase.google.com/).
2. Ative **Authentication → E-mail/senha** e crie o **Cloud Firestore**.
3. Registre um app web no projeto e copie a configuração dele para
   [`src/firebase/config.js`](src/firebase/config.js) (substituindo a minha).
4. Publique as regras deste repositório: `firebase deploy --only
   firestore:rules` ou cole o conteúdo de
   [`firestore.rules`](firestore.rules) em Firestore → Regras.
5. Em Authentication → Configurações → Domínios autorizados, adicione o
   domínio onde você vai publicar (sem isso o login é recusado com
   `auth/unauthorized-domain`). `localhost` já vem autorizado.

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
[`.github/workflows/android.yml`](.github/workflows/android.yml) (ao rodar
manualmente ou publicar uma tag `v*`) e publicado na release fixa
[`android`](https://github.com/karll0s/planner-universitario/releases/tag/android).
Ao abrir, o app confere se saiu uma versão nova nessa release e, se
tiver, mostra um aviso "Nova versão disponível" com botão para baixar
o APK atualizado (na web isso não acontece: o site já é sempre a
versão mais recente).

Para compilar o APK na sua máquina (Node 24 e Android SDK/Java 21):

```bash
npm run build:android      # build web para o Capacitor
npx cap add android        # gera o projeto Android (só na primeira vez)
npm run android:sync       # build + sincroniza assets e plugins
cd android && ./gradlew assembleDebug
```

O projeto `android/` não fica versionado: ele é gerado no CI a cada build,
junto com os ícones (gerados de `public/favicon.svg` por
[`scripts/generate-icons.mjs`](scripts/generate-icons.mjs)).

## Limitações atuais

- **APK assinado com chave de debug** (a do CI, que muda a cada build):
  ao atualizar, pode ser preciso desinstalar o app antes de instalar a
  versão nova. Os dados não se perdem — é só entrar de novo. Assinatura de
  release persistente e Play Store ficam para depois — o plano está em
  [`docs/assinatura-android.md`](docs/assinatura-android.md).
- **Testes dos cálculos e da checagem de atualização:** notas/médias,
  regras de situação e a lógica de aviso de nova versão têm testes
  automatizados (`npm test`, Vitest — 27 testes); o resto da verificação
  continua sendo lint + build no CI e uso real.
- **Um documento por usuário:** simples e suficiente para o meu uso, mas
  significa que todo o histórico de matérias/tarefas/notas vive em um único
  documento do Firestore (que tem limite de 1 MiB).
- **Sem modo offline próprio:** o PWA instala e abre, mas os dados dependem
  da conexão com o Firestore.

## Roadmap

- [x] Testes automatizados dos cálculos de notas/médias e das regras de
      situação (aprovado/recuperação/reprovado) — `npm test`
- [ ] Assinatura de release persistente para o APK (atualizar sem
      desinstalar) — plano em [`docs/assinatura-android.md`](docs/assinatura-android.md)
- [ ] Versionamento mais claro das releases Android
- [ ] Avaliar cache offline para leitura sem conexão

## Estrutura do projeto

```
planner-universitario/
├── .github/workflows/              # CI: deploy (Pages) + android (APK)
├── capacitor.config.json           # configuração do app Android
├── firestore.rules                 # regras de segurança do Firestore
├── scripts/generate-icons.mjs      # gera os ícones do app/PWA
├── docs/screenshots/               # prints usados neste README
├── index.html                      # página base (pt-BR)
├── public/                         # favicon, ícones PNG e manifest PWA
└── src/
    ├── App.jsx                     # rotas (páginas com lazy loading)
    ├── main.jsx
    ├── index.css                   # estilos e temas
    ├── capacitor.js                # integração nativa (Android)
    ├── updateCheck.js              # aviso de nova versão do APK
    ├── components/                 # Header, Sidebar, layout, cards
    ├── context/                    # Auth, Planner (dados) e Settings
    ├── firebase/                   # config, auth e Firestore
    ├── pages/                      # Home, Schedule, Subjects, Tasks,
    │                               # Grades, Profile, Settings,
    │                               # Login, Register
    └── utils/notas.js              # cálculos de médias (+ testes em __tests__/)
```

## Licença

[MIT](LICENSE) © Karllos Gabriel
