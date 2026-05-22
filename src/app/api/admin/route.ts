import { supabaseAdmin } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const password = searchParams.get('password');

    if (!password || password !== process.env.ADMIN_PASSWORD) {
      return Response.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from('registros')
      .select('*')
      .order('fecha_registro', { ascending: false });

    if (error) {
      console.error('Error obteniendo registros:', error);

      return Response.json(
        { error: 'Error al obtener registros' },
        { status: 500 }
      );
    }

    const registros = data || [];

    const totalRegistrados = registros.length;
    const totalIngresados = registros.filter((r) => r.ingresado).length;

    const porcentajeAsistencia =
      totalRegistrados > 0
        ? Math.round((totalIngresados / totalRegistrados) * 100)
        : 0;

    return Response.json({
      registros,
      metricas: {
        totalRegistrados,
        totalIngresados,
        porcentajeAsistencia,
      },
    });
  } catch (error) {
    console.error('Error admin:', error);

    return Response.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}