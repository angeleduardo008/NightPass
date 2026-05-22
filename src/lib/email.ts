import { Resend } from 'resend';
import QRCode from 'qrcode';

const resend = new Resend(process.env.RESEND_API_KEY);

type SendTicketEmailParams = {
  nombre: string;
  email: string;
  token: string;
};

export async function sendTicketEmail({
  nombre,
  email,
  token,
}: SendTicketEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('Falta RESEND_API_KEY en .env.local');
  }

  const qrBuffer = await QRCode.toBuffer(token, {
    width: 400,
    margin: 3,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
    errorCorrectionLevel: 'H',
  });

  await resend.emails.send({
    from: 'NightPass <onboarding@resend.dev>',
    to: email,
    subject: '🎵 Tu entrada para el evento · NightPass',
    html: `
      <div style="background:#0a0a0f;color:#f0ece0;padding:40px;font-family:Georgia,serif;text-align:center">
        <h1 style="color:#c9a84c;letter-spacing:3px">REGISTRO EXITOSO</h1>
        <p>Hola <b>${nombre}</b>, tu lugar está reservado.</p>
        <p>Muestra este QR en la puerta:</p>

        <img 
          src="cid:qr-ticket" 
          style="border:3px solid #c9a84c;border-radius:8px;width:300px;height:300px" 
          alt="QR NightPass"
        />

        <p style="color:#9990a8;font-size:12px;margin-top:20px">
          Token: ${token}
        </p>
      </div>
    `,
    attachments: [
      {
        filename: 'NightPass-Ticket.png',
        content: qrBuffer,
        contentId: 'qr-ticket',
      },
    ],
  });
}