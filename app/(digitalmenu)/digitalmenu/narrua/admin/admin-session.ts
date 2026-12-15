import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'narrua_admin';
export const ADMIN_PATH = '/digitalmenu/narrua/admin';

function adminPassword(): string | undefined {
  return process.env.NARRUA_ADMIN_PASSWORD || undefined;
}

/** Valor guardado no cookie: assinatura derivada da palavra-passe (muda se a palavra-passe mudar). */
export function adminSessionToken(): string | undefined {
  const password = adminPassword();
  if (!password) return undefined;
  return createHmac('sha256', password).update('narrua-admin-session').digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(adminPassword());
}

export function isCorrectAdminPassword(candidate: string): boolean {
  const password = adminPassword();
  return Boolean(password) && safeEqual(candidate, password as string);
}

export async function hasAdminSession(): Promise<boolean> {
  const expected = adminSessionToken();
  if (!expected) return false;
  const received = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(received) && safeEqual(received as string, expected);
}
