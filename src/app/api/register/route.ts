import { supabaseAdmin } from '@/lib/db';
import { createToken } from '@/lib/jwt';
import { sendTicketEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const { nombre, apellidos, dni, telefono, email } = await req.json();

    if (!nombre || !dni || !telefono || !email) {
      return Response.json(
        { error: 'Faltan datos obligatorios' },
        { status: 400 }
      );
    }

    if (!/^\d{8}$/.test(dni)) {
      return Response.json(
        { error: 'DNI inválido' },
        { status: 400 }
      );
    }

    const token = createToken(dni, nombre);

    const { error } = await supabaseAdmin.from('registros').insert({
      nombre,
      apellidos,
      dni,
      telefono,
      email,
      token,
    });

    if (error?.code === '23505') {
      return Response.json(
        { error: 'Este DNI ya está registrado' },
        { status: 409 }
      );
    }

    if (error) {
      console.error('Error Supabase register:', error);

      return Response.json(
        { error: 'Error al registrar' },
        { status: 500 }
      );
    }

    sendTicketEmail({
      nombre,
      email,
      token,
    }).catch((error) => {
      console.error('Error enviando correo:', error);
    });

    return Response.json({
      success: true,
      token,
    });
  } catch (error) {
    console.error('Error register:', error);

    return Response.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}