import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

@Injectable({ providedIn: 'root' })
export class WebQrScannerService {
  private scanner: Html5Qrcode | null = null;
  private overlay: HTMLElement | null = null;
  private currentFacingMode: 'environment' | 'user' = 'environment';
  private resolveRef: ((text: string) => void) | null = null;
  private rejectRef: ((reason?: any) => void) | null = null;
  private settled = false;
  private readonly isNative = Capacitor.getPlatform() !== 'web';

  /**
   * Escanea un QR. Usa el plugin nativo en APK y html5-qrcode en web/PWA.
   */
  scan(): Promise<string> {
    if (this.isNative) {
      return this.scanNative();
    }
    return this.scanWeb();
  }

  // ═══════════════════════════════════════════════════════
  // NATIVO: @capacitor-community/barcode-scanner + overlay
  // ═══════════════════════════════════════════════════════

  private async scanNative(): Promise<string> {
    // 1. Pedir permisos
    const status = await BarcodeScanner.checkPermission({ force: true });
    if (!status.granted) {
      throw new Error('Permisos de cámara no otorgados');
    }

    return new Promise<string>(async (resolve, reject) => {
      this.settled = false;
      this.resolveRef = resolve;
      this.rejectRef = reject;

      try {
        // 2. Mostrar overlay bonito ANTES de hacer el fondo transparente
        this.buildNativeOverlay();

        // 3. Hacer el WebView transparente para que la cámara nativa se vea
        document.body.classList.add('scanner-active');
        document.body.classList.add('scanner-active-native');
        document.documentElement.classList.add('scanner-active-native');
        await BarcodeScanner.hideBackground();

        // 4. Iniciar el escaneo nativo
        const result = await BarcodeScanner.startScan({ cameraDirection: 'back' });

        // 5. Limpiar UI
        await this.stopNative();

        if (result?.hasContent && result.content) {
          this.doResolve(result.content);
        } else {
          this.doReject(new Error('No se encontró contenido'));
        }
      } catch (err) {
        await this.stopNative();
        this.doReject(err);
      }
    });
  }

  private buildNativeOverlay() {
    this.removeOverlay();

    const overlay = document.createElement('div');
    overlay.id = 'web-qr-overlay';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 16px;
      pointer-events: none;
    `;

    // Marco de escaneo con bordes redondeados
    const scanFrame = document.createElement('div');
    scanFrame.style.cssText = `
      width: min(80vw, 300px); height: min(80vw, 300px);
      border: 3px solid #fff; border-radius: 16px;
      box-shadow: 0 0 0 4000px rgba(0,0,0,0.5);
      position: relative;
    `;

    // Esquinas decorativas
    const cornerStyle = (pos: string) => `
      position: absolute; width: 30px; height: 30px;
      border-color: #4CAF50; border-style: solid; border-width: 0;
      ${pos}
    `;
    const corners = [
      { pos: 'top: -2px; left: -2px; border-top-width: 4px; border-left-width: 4px; border-top-left-radius: 12px;' },
      { pos: 'top: -2px; right: -2px; border-top-width: 4px; border-right-width: 4px; border-top-right-radius: 12px;' },
      { pos: 'bottom: -2px; left: -2px; border-bottom-width: 4px; border-left-width: 4px; border-bottom-left-radius: 12px;' },
      { pos: 'bottom: -2px; right: -2px; border-bottom-width: 4px; border-right-width: 4px; border-bottom-right-radius: 12px;' },
    ];
    corners.forEach(c => {
      const corner = document.createElement('div');
      corner.style.cssText = cornerStyle(c.pos);
      scanFrame.appendChild(corner);
    });

    // Línea de escaneo animada
    const scanLine = document.createElement('div');
    scanLine.style.cssText = `
      position: absolute; left: 10%; right: 10%; height: 2px;
      background: linear-gradient(90deg, transparent, #4CAF50, transparent);
      top: 0; animation: qrScanLine 2s ease-in-out infinite;
    `;
    scanFrame.appendChild(scanLine);

    // Animación CSS
    const style = document.createElement('style');
    style.id = 'qr-scan-style';
    style.textContent = `
      @keyframes qrScanLine {
        0%, 100% { top: 5%; }
        50% { top: 95%; }
      }
    `;
    document.head.appendChild(style);

    // Label
    const label = document.createElement('p');
    label.textContent = 'Apunta la cámara al código QR';
    label.style.cssText = `
      color: #fff; font-size: 15px; text-align: center;
      margin: 0 16px; text-shadow: 0 1px 3px rgba(0,0,0,0.8);
      pointer-events: none;
    `;

    // Botón cancelar (este SÍ necesita pointer-events)
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '✕ Cancelar';
    cancelBtn.style.cssText = `
      padding: 12px 32px; background: rgba(200,50,50,0.85);
      color: #fff; border: none; border-radius: 8px;
      font-size: 16px; cursor: pointer; pointer-events: auto;
      backdrop-filter: blur(4px);
    `;
    cancelBtn.onclick = async () => {
      await this.stopNative();
      this.doReject(new Error('Escaneo cancelado'));
    };

    overlay.appendChild(scanFrame);
    overlay.appendChild(label);
    overlay.appendChild(cancelBtn);

    document.body.appendChild(overlay);
    this.overlay = overlay;
  }

  private async stopNative() {
    try { await BarcodeScanner.stopScan(); } catch (_) {}
    try { await BarcodeScanner.showBackground(); } catch (_) {}
    document.body.classList.remove('scanner-active');
    document.body.classList.remove('scanner-active-native');
    document.documentElement.classList.remove('scanner-active-native');
    this.removeOverlay();
    const style = document.getElementById('qr-scan-style');
    if (style) style.remove();
  }

  // ═══════════════════════════════════════════════════════
  // WEB / PWA: html5-qrcode
  // ═══════════════════════════════════════════════════════

  private scanWeb(): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.settled = false;
      this.resolveRef = resolve;
      this.rejectRef = reject;
      this.currentFacingMode = 'environment';
      this.buildWebOverlay();
      this.startHtml5Scanner();
    });
  }

  private buildWebOverlay() {
    this.removeOverlay();

    const overlay = document.createElement('div');
    overlay.id = 'web-qr-overlay';
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.92);
      z-index: 99999; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 16px;
    `;

    const scanArea = document.createElement('div');
    scanArea.id = 'web-qr-reader';
    scanArea.style.cssText = `
      width: min(90vw, 400px); height: min(90vw, 400px);
      overflow: hidden; border-radius: 16px;
      border: 3px solid #fff; position: relative;
    `;

    const label = document.createElement('p');
    label.textContent = 'Apunta la cámara trasera al código QR';
    label.style.cssText = `color:#fff; font-size:15px; text-align:center; margin:0 16px;`;

    const row = document.createElement('div');
    row.style.cssText = `display:flex; gap:12px;`;

    const flipBtn = document.createElement('button');
    flipBtn.textContent = '🔄 Cambiar Cámara';
    flipBtn.style.cssText = `
      padding: 10px 20px; background: rgba(255,255,255,0.15);
      color:#fff; border:1px solid rgba(255,255,255,0.4); border-radius:8px;
      font-size:14px; cursor:pointer;
    `;
    flipBtn.onclick = () => this.flipCamera();

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '✕ Cancelar';
    cancelBtn.style.cssText = `
      padding: 10px 20px; background: rgba(200,50,50,0.8);
      color:#fff; border:none; border-radius:8px;
      font-size:14px; cursor:pointer;
    `;
    cancelBtn.onclick = async () => {
      await this.stopWeb();
      this.doReject(new Error('Escaneo cancelado'));
    };

    row.appendChild(flipBtn);
    row.appendChild(cancelBtn);
    overlay.appendChild(scanArea);
    overlay.appendChild(label);
    overlay.appendChild(row);

    document.body.appendChild(overlay);
    this.overlay = overlay;
  }

  private async startHtml5Scanner() {
    if (this.scanner) {
      try { await this.scanner.stop(); } catch (_) {}
      this.scanner = null;
    }

    this.scanner = new Html5Qrcode('web-qr-reader', {
      verbose: false,
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
    });

    const config = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0,
    };

    try {
      await this.scanner.start(
        { facingMode: this.currentFacingMode },
        config,
        async (decodedText) => {
          await this.stopWeb();
          await new Promise(r => setTimeout(r, 100));
          this.doResolve(decodedText);
        },
        () => { /* scan frame errors — ignore */ }
      );
    } catch (err) {
      console.error('Html5Qrcode start error:', err);
      await this.stopWeb();
      this.doReject(err);
    }
  }

  private async flipCamera() {
    this.currentFacingMode = this.currentFacingMode === 'environment' ? 'user' : 'environment';
    if (this.scanner) {
      try { await this.scanner.stop(); } catch (_) {}
      this.scanner = null;
    }
    await this.startHtml5Scanner();
  }

  private async stopWeb() {
    if (this.scanner) {
      try { await this.scanner.stop(); } catch (_) {}
      this.scanner = null;
    }
    this.removeOverlay();
  }

  // ═══════════════════════════════════════════════════════
  // COMÚN
  // ═══════════════════════════════════════════════════════

  async stop() {
    if (this.isNative) {
      await this.stopNative();
    } else {
      await this.stopWeb();
    }
  }

  private removeOverlay() {
    const old = document.getElementById('web-qr-overlay');
    if (old) old.remove();
    this.overlay = null;
  }

  private doResolve(text: string) {
    if (this.settled) return;
    this.settled = true;
    if (this.resolveRef) {
      this.resolveRef(text);
      this.resolveRef = null;
      this.rejectRef = null;
    }
  }

  private doReject(reason?: any) {
    if (this.settled) return;
    this.settled = true;
    if (this.rejectRef) {
      this.rejectRef(reason);
      this.resolveRef = null;
      this.rejectRef = null;
    }
  }
}
