'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  ADMIN_COOKIE,
  ADMIN_PATH,
  adminSessionToken,
  isCorrectAdminPassword,
} from './admin-session';

export interface LoginState {
  error?: string;
}

const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

export async function loginAdmin(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get('password') ?? '');

  if (!isCorrectAdminPassword(password)) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: 'Palavra-passe errada. Tente outra vez.' };
  }

  (await cookies()).set(ADMIN_COOKIE, adminSessionToken() as string, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: ADMIN_PATH,
    maxAge: THIRTY_DAYS_IN_SECONDS,
  });

  redirect(ADMIN_PATH);
}

export async function logoutAdmin(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: ADMIN_PATH });
  redirect(ADMIN_PATH);
}
