'use client';

import { useEffect, useRef, useState } from 'react';
import { BrowserQRCodeReader, IScannerControls } from '@zxing/browser';
import type { Result } from '@zxing/library';

type CheckinStatus = 'OK' | 'DUPLICATE' | 'INVALID';

export default function Scanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scanningRef = useRef(true);

  const [status, setStatus] = useState('Esperando lectura...');
  const [resultScreen, setResultScreen] = useState<{
    color: string;
    icon: string;
    title: string;
    nombre?: string;
  } | null>(null);

  // Después de escanear → mostrar resultado 3 segundos
  const showResult = (
    status: CheckinStatus,
    nombre?: string
  ) => {
    const configs = {
      OK: {
        color: '#00e676',
        icon: '✅',
        title: 'ACCESO PERMITIDO',
        sound: '/beep-ok.mp3',
      },
      DUPLICATE: {
        color: '#ffd600',
        icon: '⚠️',
        title: 'YA INGRESÓ',
        sound: '/beep-warn.mp3',
      },
      INVALID: {
        color: '#ff4444',
        icon: '🚫',
        title: 'CÓDIGO INVÁLIDO',
        sound: '/beep-error.mp3',
      },
    };

    const config = configs[status];

    setResultScreen({
      color: config.color,
      icon: config.icon,
      title: config.title,
      nombre,
    });

    // Vibrar celular
    if ('vibrate' in navigator) {
      navigator.vibrate(status === 'OK' ? [200] : [200, 100, 200]);
    }

    // Sonido
    const audio = new Audio(config.sound);
    audio.play().catch(() => {
      console.log('El navegador bloqueó el sonido automático');
    });

    setTimeout(() => {
      setResultScreen(null);
      scanningRef.current = true;
      setStatus('Esperando lectura...');
    }, 3000);
  };

  const processCheckin = async (token: string) => {
    try {
      scanningRef.current = false;
      setStatus('Validando ticket...');

      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (data.status === 'OK') {
        setStatus(`✅ Entrada válida: ${data.nombre}`);
        showResult('OK', data.nombre);
      } else if (data.status === 'DUPLICATE') {
        setStatus(`⚠️ Ticket ya usado: ${data.nombre}`);
        showResult('DUPLICATE', data.nombre);
      } else {
        setStatus('❌ Ticket inválido');
        showResult('INVALID');
      }
    } catch (error) {
      console.error('Error validando QR:', error);
      setStatus('❌ Error al validar ticket');
      showResult('INVALID');
    }
  };

  useEffect(() => {
    const codeReader = new BrowserQRCodeReader();
    let controls: IScannerControls | undefined;

    const startScanner = async () => {
      if (!videoRef.current) return;

      try {
        controls = await codeReader.decodeFromConstraints(
          {
            video: {
              facingMode: 'environment',
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          },
          videoRef.current,
          async (result: Result | undefined) => {
            if (result && scanningRef.current) {
              const rawText = result.getText().trim();

              if (!rawText || rawText.length < 20) {
                console.log('QR leído pero no parece token válido:', rawText);
                return;
              }

              await processCheckin(rawText);
            }
          }
        );
      } catch (error) {
        console.error('Error iniciando cámara:', error);
        setStatus('No se pudo abrir la cámara');
      }
    };

    startScanner();

    return () => {
      controls?.stop();
    };
  }, []);

  if (resultScreen) {
    return (
      <main
        className="min-h-screen flex items-center justify-center text-center px-4"
        style={{ backgroundColor: resultScreen.color }}
      >
        <div className="text-black">
          <div className="text-7xl mb-4">{resultScreen.icon}</div>

          <h1 className="text-3xl font-black tracking-widest">
            {resultScreen.title}
          </h1>

          {resultScreen.nombre && (
            <p className="mt-4 text-xl font-semibold">
              {resultScreen.nombre}
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111118] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4">
          Scanner NightPass
        </h1>

        <div className="rounded-xl overflow-hidden border border-yellow-600 bg-black">
          <video
            ref={videoRef}
            className="w-full"
            autoPlay
            muted
            playsInline
          />
        </div>

        <p className="mt-5 text-lg font-semibold">
          {status}
        </p>
      </div>
    </main>
  );
}