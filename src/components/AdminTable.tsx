'use client';

import { useState } from 'react';

type Registro = {
  id: string;
  nombre: string;
  apellidos?: string;
  dni: string;
  telefono: string;
  email: string;
  token: string;
  ingresado: boolean;
  hora_ingreso?: string | null;
  fecha_registro?: string | null;
};

type AdminResponse = {
  registros: Registro[];
  metricas: {
    totalRegistrados: number;
    totalIngresados: number;
    porcentajeAsistencia: number;
  };
};

export default function AdminTable() {
  const [password, setPassword] = useState('');
  const [data, setData] = useState<AdminResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const cargarDatos = async () => {
    if (!password.trim()) {
      alert('Ingresa la contraseña de administrador');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `/api/admin?password=${encodeURIComponent(password)}`
      );

      const result = await res.json();

      if (!res.ok) {
        alert(result.error || 'No autorizado');
        return;
      }

      setData(result);
    } catch (error) {
      console.error('Error cargando admin:', error);
      alert('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const exportarCSV = () => {
    if (!data?.registros?.length) {
      alert('No hay registros para exportar');
      return;
    }

    const headers = [
      'Nombre',
      'Apellidos',
      'DNI',
      'Telefono',
      'Email',
      'Ingresado',
      'Hora Ingreso',
      'Fecha Registro',
    ];

    const rows = data.registros.map((r) => [
      r.nombre,
      r.apellidos || '',
      r.dni,
      r.telefono,
      r.email,
      r.ingresado ? 'SI' : 'NO',
      r.hora_ingreso || '',
      r.fecha_registro || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'registros-nightpass.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#111118] text-white px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[#c9a84c] text-center mb-6">
          Panel Administrador
        </h1>

        {!data && (
          <section className="max-w-md mx-auto bg-[#1b1b25] rounded-2xl p-5">
            <p className="text-gray-300 text-center mb-4">
              Ingresa la contraseña para ver los registros.
            </p>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña admin"
              className="w-full rounded-xl px-4 py-3 text-black outline-none"
            />

            <button
              onClick={cargarDatos}
              disabled={loading}
              className="w-full mt-4 bg-[#c9a84c] hover:bg-[#b9973e] text-black py-3 rounded-xl font-bold disabled:opacity-60"
            >
              {loading ? 'Cargando...' : 'Ingresar'}
            </button>
          </section>
        )}

        {data && (
          <>
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-[#1b1b25] rounded-2xl p-5 text-center">
                <p className="text-gray-400">Registrados</p>
                <h2 className="text-4xl font-bold text-[#c9a84c]">
                  {data.metricas.totalRegistrados}
                </h2>
              </div>

              <div className="bg-[#1b1b25] rounded-2xl p-5 text-center">
                <p className="text-gray-400">Ingresaron</p>
                <h2 className="text-4xl font-bold text-green-400">
                  {data.metricas.totalIngresados}
                </h2>
              </div>

              <div className="bg-[#1b1b25] rounded-2xl p-5 text-center">
                <p className="text-gray-400">Asistencia</p>
                <h2 className="text-4xl font-bold text-yellow-400">
                  {data.metricas.porcentajeAsistencia}%
                </h2>
              </div>
            </section>

            <div className="flex justify-between items-center mb-4 gap-3">
              <button
                onClick={cargarDatos}
                className="bg-[#1b1b25] px-4 py-2 rounded-lg"
              >
                Actualizar
              </button>

              <button
                onClick={exportarCSV}
                className="bg-[#c9a84c] hover:bg-[#b9973e] text-black px-4 py-2 rounded-lg font-bold"
              >
                Exportar CSV
              </button>
            </div>

            <section className="overflow-x-auto bg-[#1b1b25] rounded-2xl">
              <table className="w-full text-sm">
                <thead className="bg-[#252536] text-[#c9a84c]">
                  <tr>
                    <th className="p-3 text-left">Nombre</th>
                    <th className="p-3 text-left">DNI</th>
                    <th className="p-3 text-left">Teléfono</th>
                    <th className="p-3 text-left">Correo</th>
                    <th className="p-3 text-left">Estado</th>
                    <th className="p-3 text-left">Hora ingreso</th>
                  </tr>
                </thead>

                <tbody>
                  {data.registros.map((registro) => (
                    <tr
                      key={registro.id}
                      className="border-t border-white/10"
                    >
                      <td className="p-3">
                        {registro.nombre} {registro.apellidos}
                      </td>

                      <td className="p-3">{registro.dni}</td>

                      <td className="p-3">{registro.telefono}</td>

                      <td className="p-3 break-all">{registro.email}</td>

                      <td className="p-3">
                        {registro.ingresado ? (
                          <span className="text-green-400 font-bold">
                            Ingresó
                          </span>
                        ) : (
                          <span className="text-yellow-400 font-bold">
                            Pendiente
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        {registro.hora_ingreso
                          ? new Date(registro.hora_ingreso).toLocaleString()
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>
    </main>
  );
}