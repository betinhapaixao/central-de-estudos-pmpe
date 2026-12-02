import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  MonitorDown,
  MoreVertical,
  Share,
  Smartphone,
  SquarePlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

function isStandalone(): boolean {
  const iosNavigator = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    iosNavigator.standalone === true
  );
}

export function InstallApp() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  useEffect(() => {
    const userAgent = navigator.userAgent;
    setIos(
      /iPad|iPhone|iPod/.test(userAgent) ||
        (navigator.maxTouchPoints > 1 && /Macintosh/.test(userAgent)),
    );
    setInstalled(isStandalone());

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setInstructionsOpen(false);
    };
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const handleDisplayMode = () => setInstalled(isStandalone());

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    displayMode.addEventListener("change", handleDisplayMode);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
      displayMode.removeEventListener("change", handleDisplayMode);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) {
      setInstructionsOpen(true);
      return;
    }

    const promptEvent = deferredPrompt;
    setDeferredPrompt(null);

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "dismissed") setInstructionsOpen(true);
    } catch {
      setInstructionsOpen(true);
    }
  }

  if (installed) {
    return (
      <span className="install-complete" title="Aplicativo instalado">
        <CheckCircle2 size={16} />
        <span className="install-app-label">Aplicativo instalado</span>
      </span>
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="install-app-trigger"
        onClick={handleInstall}
        aria-label="Instalar Central PMPE"
      >
        <Download size={16} />
        <span className="install-app-label">Instalar app</span>
      </Button>

      <Dialog open={instructionsOpen} onOpenChange={setInstructionsOpen}>
        <DialogContent className="install-dialog">
          <DialogHeader>
            <DialogTitle>
              {ios ? "Instale no seu iPhone ou iPad" : "Tenha a Central PMPE sempre à mão"}
            </DialogTitle>
            <DialogDescription>
              Instale o aplicativo para abrir sua preparação direto pela tela inicial.
            </DialogDescription>
          </DialogHeader>

          {ios ? (
            <ol className="install-steps">
              <li>
                <span className="install-step-icon"><Share size={19} /></span>
                <span>No Safari, toque em <strong>Compartilhar</strong>.</span>
              </li>
              <li>
                <span className="install-step-icon"><SquarePlus size={19} /></span>
                <span>Escolha <strong>Adicionar à Tela de Início</strong>.</span>
              </li>
              <li>
                <span className="install-step-icon"><CheckCircle2 size={19} /></span>
                <span>Confirme em <strong>Adicionar</strong>.</span>
              </li>
            </ol>
          ) : (
            <div className="install-guides">
              <section>
                <Smartphone size={20} />
                <div>
                  <h3>Android</h3>
                  <p>No Chrome, abra o menu e toque em <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p>
                </div>
              </section>
              <section>
                <MonitorDown size={20} />
                <div>
                  <h3>Computador</h3>
                  <p>No Chrome ou Edge, use o ícone de instalação na barra de endereço ou o menu <MoreVertical className="inline" size={14} /> e escolha <strong>Instalar Central PMPE</strong>.</p>
                </div>
              </section>
            </div>
          )}

          <p className="install-privacy">
            Somente a interface pública fica disponível offline. Seus estudos e credenciais não são copiados para o cache.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
