import crypto from 'node:crypto';

const SCRYPT_PREFIX = 'scrypt';
const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const SCRYPT_PARAMS: crypto.ScryptOptions = {
  N: 16384,
  r: 8,
  p: 1,
};

/**
 * Hashes a plaintext password using salted scrypt (`scrypt$<saltHex>$<hashHex>`).
 */
export function hashPassword(password: string): string {
  if (!password) {
    throw new Error('Password cannot be empty.');
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS);
  return `${SCRYPT_PREFIX}$${salt.toString('hex')}$${derivedKey.toString('hex')}`;
}

/**
 * Verifies a plaintext password against a stored `scrypt$<salt>$<hash>` string
 * using constant-time comparison (`crypto.timingSafeEqual`).
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== SCRYPT_PREFIX) {
    return false;
  }

  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) return false;

  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    if (salt.length !== SALT_BYTES || expected.length !== KEY_LENGTH) {
      return false;
    }
    const derived = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS);
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
