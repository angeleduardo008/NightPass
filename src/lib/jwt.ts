import jwt, { JwtPayload } from 'jsonwebtoken';

export type TokenPayload = {
  dni: string;
  nombre: string;
  v: number;
};

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('Falta JWT_SECRET en .env.local');
  }

  return secret;
}

// Convierte el JWT para que sea más compatible con QR/URL
function encodeToken(token: string) {
  return token.replace(/\./g, '-');
}

// Devuelve el JWT a su formato original
function decodeToken(token: string) {
  return token.replace(/-/g, '.');
}

// Al REGISTRAR: generar token
export function createToken(dni: string, nombre: string) {
  const token = jwt.sign(
    {
      dni,
      nombre,
      v: 1,
    },
    getJwtSecret(),
    {
      expiresIn: '60d',
    }
  );

  return encodeToken(token);
}

// Al ESCANEAR: verificar token
export function verifyToken(token: string): TokenPayload | null {
  try {
    const originalToken = decodeToken(token);
    const decoded = jwt.verify(originalToken, getJwtSecret()) as JwtPayload;

    if (
      typeof decoded.dni !== 'string' ||
      typeof decoded.nombre !== 'string' ||
      typeof decoded.v !== 'number'
    ) {
      return null;
    }

    return {
      dni: decoded.dni,
      nombre: decoded.nombre,
      v: decoded.v,
    };
  } catch {
    return null;
  }
}