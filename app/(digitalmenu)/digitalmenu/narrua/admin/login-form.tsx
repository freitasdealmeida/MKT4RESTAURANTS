'use client';

import { useActionState } from 'react';
import { loginAdmin, type LoginState } from './actions';

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAdmin, initialState);

  return (
    <form action={formAction} className="admin-login-form">
      <label htmlFor="admin-password" className="admin-login-label">
        Palavra-passe
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className="admin-login-input"
      />
      {state.error && (
        <p role="alert" className="admin-login-error">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={isPending} className="admin-login-submit">
        {isPending ? 'A entrar…' : 'Entrar'}
      </button>
    </form>
  );
}
