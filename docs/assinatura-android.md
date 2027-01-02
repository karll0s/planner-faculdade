# Assinatura do APK Android — estado atual e plano

## Estado atual (honesto)

Hoje o APK é **debug-signed**: o workflow `.github/workflows/android.yml`
compila com a chave de debug gerada no runner. Como essa chave muda a
cada execução, atualizar o app instalado pode exigir desinstalar antes
(os dados ficam no Firebase, então nada se perde além do login).

A assinatura persistente depende de uma chave gerada e guardada pelo
dono do projeto — ela **ainda não existe**. Este documento é o plano
para quando ela for criada; nenhum passo aqui foi executado.

## Plano de assinatura persistente

### 1. Gerar o keystore (localmente, pelo dono)

Na máquina do dono, nunca no CI nem em ambiente compartilhado:

```bash
keytool -genkeypair -v \
  -keystore planner-release.keystore \
  -alias planner \
  -keyalg RSA -keysize 2048 -validity 10000
```

- Guardar o arquivo e as senhas **fora do Git** (gerenciador de senhas
  + backup offline). Perder a chave = nunca mais atualizar o app
  instalado por cima; quem tiver a chave pode assinar APKs como se
  fossem o app.
- Nunca commitar o keystore, nem mesmo "temporariamente".

### 2. Secrets no GitHub Actions

Em Settings → Secrets and variables → Actions do repositório:

| Secret | Conteúdo |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | keystore codificado em base64 (`base64 -w0 planner-release.keystore`) |
| `ANDROID_KEYSTORE_PASSWORD` | senha do keystore |
| `ANDROID_KEY_ALIAS` | alias da chave (ex.: `planner`) |
| `ANDROID_KEY_PASSWORD` | senha da chave |

### 3. Como o workflow usaria

Antes do `gradlew assembleRelease`, decodificar o secret para um
arquivo temporário do runner e passar as credenciais ao Gradle via
variáveis de ambiente, configurando um `signingConfig` de release no
`android/app/build.gradle` gerado no CI (o projeto `android/` não é
versionado; é gerado pelo Capacitor no workflow). O APK assinado
substituiria o debug na release fixa `android`.

Transição: a primeira versão release-signed **não** atualiza por cima
da debug-signed — é preciso desinstalar uma vez. A partir daí, todas
as atualizações instalam por cima normalmente.

## Versionamento e atualização (como já funciona)

- A versão vem do `package.json` (hoje `1.1.1`): vira `versionName`
  do APK e o `versionCode` é derivado dela (`1.1.1` → `10101`).
- O workflow grava `build: N` (número da execução) nas notas da
  release fixa `android` e injeta o mesmo número no app
  (`VITE_APP_BUILD`).
- Ao abrir, o app Android consulta a release e mostra o banner
  "Nova versão disponível" se o build publicado for maior
  (`src/updateCheck.js`, com testes em `src/__tests__/updateCheck.test.js`).
- Para lançar versão nova: subir a versão no `package.json`, commitar
  e disparar o workflow Android.

## Firebase — estado e pendências

- **Regras do Firestore** (`firestore.rules`): cada usuário autenticado
  só lê/escreve o próprio documento `users/{uid}`; qualquer outro
  caminho é negado. Mínimas e corretas para o modelo de dados atual.
- **Chave de API web**: restringida por domínio no Google Cloud
  (referenciadores HTTP `karll0s.github.io/*` e `localhost/*`) depois
  de detectado uso indevido com uma API de geocoding que o app não usa.
- **Pendências de console** (verificação manual do dono, sem pressa):
  - revisar as 25 APIs habilitadas para a chave e estreitar para só as
    que o Firebase usa, se for seguro;
  - conferir cotas e métricas de consumo;
  - confirmar que não há cobrança inesperada (projeto no plano gratuito);
  - conferir os domínios autorizados do Authentication.
