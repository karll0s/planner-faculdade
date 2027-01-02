import { useEffect, useState } from "react";

import {
  URL_DOWNLOAD_APK,
  dispensarAtualizacao,
  verificarAtualizacao,
} from "../updateCheck";

// Banner discreto (não bloqueante) avisando que saiu um APK mais
// novo. Só aparece no app Android: na web a checagem nem roda.
// Fica no fluxo da página, acima do conteúdo, sem cobrir a
// navegação inferior do celular.
function UpdateBanner() {
  const [atualizacao, setAtualizacao] = useState(null);

  useEffect(() => {
    let ativo = true;
    verificarAtualizacao().then((resultado) => {
      if (ativo) setAtualizacao(resultado);
    });
    return () => {
      ativo = false;
    };
  }, []);

  if (!atualizacao) return null;

  async function baixar() {
    try {
      // Abre no navegador do sistema, fora do WebView do app, para o
      // Android baixar o APK e oferecer a instalação.
      const { Browser } = await import("@capacitor/browser");
      await Browser.open({ url: URL_DOWNLOAD_APK });
    } catch {
      window.open(URL_DOWNLOAD_APK, "_blank", "noopener");
    }
  }

  function dispensar() {
    dispensarAtualizacao(atualizacao.build);
    setAtualizacao(null);
  }

  return (
    <div className="update-banner" role="status">
      <div className="update-banner-texto">
        <strong>
          Nova versão disponível
          {atualizacao.versao ? ` (v${atualizacao.versao})` : ""}
        </strong>
        <span>Baixe o APK novo para atualizar o app.</span>
      </div>

      <button
        type="button"
        className="update-banner-baixar"
        onClick={baixar}
      >
        Baixar
      </button>

      <button
        type="button"
        className="update-banner-fechar"
        onClick={dispensar}
        aria-label="Dispensar aviso de atualização"
      >
        ×
      </button>
    </div>
  );
}

export default UpdateBanner;
