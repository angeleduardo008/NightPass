import { supabaseAdmin } from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

export async function POST(req: Request) {
  try {
    const { token } = await req.json();

    if (!token) {
      return Response.json(
        { status: 'INVALID', message: 'Token requerido' },
        { status: 400 }
      );
    }

    // 1. Verificar JWT anti-falsificación
    const payload = verifyToken(token);

    if (!payload) {
      return Response.json({
        status: 'INVALID',
        message: 'QR inválido o manipulado',
      });
    }

    // 2. Buscar registro en Supabase
    const { data, error } = await supabaseAdmin
      .from('registros')
      .select('*')
      .eq('token', token)
      .single();

    if (error || !data) {
      return Response.json({
        status: 'INVALID',
        message: 'Registro no encontrado',
      });
    }

    // 3. Si ya ingresó, avisar duplicado
    if (data.ingresado) {
      return Response.json({
        status: 'DUPLICATE',
        nombre: data.nombre,
        horaIngreso: data.hora_ingreso,
      });
    }

    // 4. Marcar como ingresado
    const horaIngreso = new Date().toISOString();

    const { error: updateError } = await supabaseAdmin
      .from('registros')
      .update({
        ingresado: true,
        hora_ingreso: horaIngreso,
      })
      .eq('token', token);

    if (updateError) {
      console.error('Error actualizando check-in:', updateError);

      return Response.json(
        {
          status: 'ERROR',
          message: 'No se pudo registrar el ingreso',
        },
        { status: 500 }
      );
    }

    return Response.json({
      status: 'OK',
      nombre: data.nombre,
      horaIngreso,
    });
  } catch (error) {
    console.error('Error en check-in:', error);

    return Response.json(
      {
        status: 'ERROR',
        message: 'Error interno del servidor',
      },
      { status: 500 }
    );
  }
}