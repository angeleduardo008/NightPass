'use client';

import { useState } from 'react';
import QRTicket from '@/components/QRTicket';

type UserData = {
  nombres: string;
  apellidos?: string;
  dni?: string;
};

export default function RegisterForm() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);

  const [dni, setDni] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');

  const handleDniChange = async (value: string) => {
    const onlyNumbers = value.replace(/\D/g, '');

    setDni(onlyNumbers);

    if (onlyNumbers.length < 8) {
      setUserData(null);
      setStep(1);
      return;
    }

    if (onlyNumbers.length === 8) {
      setLoading(true);

      try {
        const res = await fetch(`/api/dni?dni=${onlyNumbers}`);
        const data = await res.json();

        if (!res.ok) {
          setUserData(null);
          alert(data.error || 'No se encontraron datos para este DNI');
          return;
        }

        if (data.nombres) {
          setUserData(data);
          setStep(2);
        }
      } catch (error) {
        console.error('Error consultando DNI:', error);
        alert('Error al consultar el DNI');
      } finally {
        setLoading(false);
      }
    }
  };

  const finalizarRegistro = async () => {
    if (!userData) {
      alert('Primero debes consultar un DNI válido');
      return;
    }

    if (!telefono.trim()) {
      alert('Ingresa tu teléfono');
      return;
    }

    if (!email.trim()) {
      alert('Ingresa tu correo electrónico');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: userData.nombres,
          apellidos: userData.apellidos || '',
          dni,
          telefono,
          email,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Error al registrar');
        return;
      }

      setToken(data.token);
      setStep(3);
    } catch (error) {
      console.error('Error registrando:', error);
      alert('Error al registrar. Inténtalo nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#111118] text-white">
      <div className="max-w-md mx-auto px-4 py-8">
        {step === 1 && (
          <section>
            <h1 className="text-3xl font-bold text-center mb-3 text-[#c9a84c]">
              NightPass
            </h1>

            <p className="text-center mb-8 text-gray-300">
              Ingresa tu DNI para iniciar tu registro
            </p>

            <input
              type="text"
              value={dni}
              onChange={(e) => handleDniChange(e.target.value)}
              maxLength={8}
              placeholder="DNI"
              className="w-full rounded-xl px-4 py-4 text-black outline-none text-center text-xl font-semibold"
            />

            {loading && (
              <p className="text-center mt-4 text-[#c9a84c]">
                Consultando DNI...
              </p>
            )}
          </section>
        )}

        {step === 2 && userData && (
          <section>
            <h1 className="text-2xl font-bold text-center mb-6 text-[#c9a84c]">
              Confirma tus datos
            </h1>

            <div className="bg-[#1b1b25] rounded-2xl p-5 space-y-3 mb-5">
              <p>
                <strong>Nombre:</strong> {userData.nombres}
              </p>

              <p>
                <strong>Apellidos:</strong>{' '}
                {userData.apellidos || 'No disponible'}
              </p>

              <p>
                <strong>DNI:</strong> {dni}
              </p>
            </div>

            <div className="space-y-4">
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Teléfono"
                className="w-full rounded-xl px-4 py-4 text-black outline-none"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo electrónico"
                className="w-full rounded-xl px-4 py-4 text-black outline-none"
              />
            </div>

            <button
              onClick={finalizarRegistro}
              disabled={loading}
              className="w-full mt-6 bg-[#c9a84c] hover:bg-[#b9973e] text-black py-4 rounded-xl font-bold disabled:opacity-60"
            >
              {loading ? 'Registrando...' : 'Finalizar Registro'}
            </button>

            <button
              onClick={() => {
                setStep(1);
                setDni('');
                setUserData(null);
                setTelefono('');
                setEmail('');
              }}
              className="w-full mt-3 text-gray-400 text-sm"
            >
              Cambiar DNI
            </button>
          </section>
        )}

        {step === 3 && (
          <section>
            <h1 className="text-3xl font-bold text-center mb-4 text-[#c9a84c]">
              Registro exitoso
            </h1>

            <p className="text-center text-gray-300 mb-6">
              Tu entrada fue generada correctamente.
            </p>

            <QRTicket
              token={token}
              nombre={`${userData?.nombres || ''} ${userData?.apellidos || ''}`}
              email={email}
            />
          </section>
        )}
      </div>
    </main>
  );
}