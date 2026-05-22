export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const dni = searchParams.get('dni');

    if (!dni || !/^\d{8}$/.test(dni)) {
      return Response.json(
        { error: 'DNI inválido' },
        { status: 400 }
      );
    }

    const token = process.env.JSONPE_API_TOKEN;

    if (!token) {
      return Response.json(
        { error: 'Falta configurar JSONPE_API_TOKEN en .env.local' },
        { status: 500 }
      );
    }

    const authorization = token.startsWith('Bearer ')
      ? token
      : `Bearer ${token}`;

    const res = await fetch('https://api.json.pe/api/dni', {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ dni }),
      cache: 'no-store',
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success) {
      console.error('Error JSON.pe:', {
        status: res.status,
        data,
      });

      return Response.json(
        {
          error: 'DNI no encontrado o token inválido',
          statusApi: res.status,
          detalle: data,
        },
        { status: 404 }
      );
    }

    const persona = data.data;

    return Response.json({
      dni,
      nombres: persona.nombres || '',
      apellidoPaterno: persona.apellido_paterno || '',
      apellidoMaterno: persona.apellido_materno || '',
      apellidos: `${persona.apellido_paterno || ''} ${persona.apellido_materno || ''}`.trim(),
      nombreCompleto: persona.nombre_completo || '',
    });
  } catch (error) {
    console.error('Error consultando DNI con JSON.pe:', error);

    return Response.json(
      { error: 'Error interno al consultar DNI' },
      { status: 500 }
    );
  }
}