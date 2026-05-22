'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';

type QRTicketProps = {
  token: string;
  nombre: string;
  email?: string;
};

export default function QRTicket({ token, nombre, email }: QRTicketProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const generarQR = async () => {
      if (!token) return;

      const qr = await QRCode.toDataURL(token, {
        width: 320,
        margin: 3,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      });

      setQrDataUrl(qr);
    };

    generarQR();
  }, [token]);

  const downloadQR = async () => {
    if (!ticketRef.current) {
      alert('No se encontró el ticket para descargar');
      return;
    }

    const canvas = await html2canvas(ticketRef.current);
    const link = document.createElement('a');

    link.download = `NightPass-${nombre || 'ticket'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="w-full">
      <div
        ref={ticketRef}
        className="bg-[#111118] border border-[#c9a84c] rounded-2xl p-6 text-center text-white"
      >
        <h2 className="text-2xl font-bold text-[#c9a84c] mb-2">
          NightPass
        </h2>

        <p className="text-sm text-gray-300 mb-4">
          Ticket de ingreso
        </p>

        <p className="font-semibold mb-4">
          {nombre}
        </p>

        {qrDataUrl && (
          <img
            src={qrDataUrl}
            alt="QR NightPass"
            className="mx-auto w-[300px] h-[300px] rounded-lg border border-[#c9a84c]"
          />
        )}

        <p className="mt-4 text-sm text-gray-300">
          Presenta este QR al ingresar
        </p>

        {email && (
          <p className="mt-2 text-xs text-gray-400 break-all">
            También se enviará a: {email}
          </p>
        )}
      </div>

      <button
        onClick={downloadQR}
        className="w-full mt-5 bg-[#c9a84c] hover:bg-[#b9973e] text-black py-4 rounded-xl font-bold"
      >
        Descargar Ticket QR
      </button>
    </section>
  );
}