import { Capacitor } from '@capacitor/core'

// Botão voltar do Android (app via Capacitor): volta para a tela
// anterior do histórico; na tela inicial, fecha o app — que é o
// comportamento esperado de um app Android. Na web não faz nada.
export async function setupAndroidBackButton() {
  if (!Capacitor.isNativePlatform()) return

  const { App } = await import('@capacitor/app')
  await App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back()
    } else {
      App.exitApp()
    }
  })
}
