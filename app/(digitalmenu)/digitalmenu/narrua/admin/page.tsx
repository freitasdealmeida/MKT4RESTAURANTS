import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import './admin.css';
import { logoutAdmin } from './actions';
import { hasAdminSession, isAdminPasswordConfigured } from './admin-session';
import LoginForm from './login-form';
import RefreshButton from './refresh-button';
import { formatDay, summarizeVisits, type CountRow } from './visit-summary';
import { isVisitStoreConfigured, readHourlyVisits } from '../visit-stats';

export const metadata: Metadata = {
  title: 'NARRUA | Visitas do menu',
  robots: { index: false, follow: false },
};

const numberFormat = new Intl.NumberFormat('pt-PT');

export default function NarruaAdminPage() {
  return (
    <div className="visit-admin-page">
      <main className="visit-admin-container">
        <header className="visit-admin-header">
          <p className="visit-admin-kicker">NARRUA · Administração</p>
          <h1 className="visit-admin-title">Visitas do menu</h1>
        </header>

        <Suspense fallback={<p className="visit-admin-note">A carregar…</p>}>
          <AdminContent />
        </Suspense>
      </main>
    </div>
  );
}

async function AdminContent() {
  // Sem NARRUA_ADMIN_PASSWORD definida, o painel fica aberto (decisão atual do cliente).
  // Basta definir a variável no servidor para voltar a pedir palavra-passe.
  if (!isAdminPasswordConfigured()) {
    return <VisitDashboard canLogout={false} />;
  }

  if (!(await hasAdminSession())) {
    return (
      <section className="admin-login" aria-label="Entrar">
        <p className="visit-admin-note">Área reservada. Introduza a palavra-passe.</p>
        <LoginForm />
      </section>
    );
  }

  return <VisitDashboard canLogout />;
}

async function VisitDashboard({ canLogout }: { canLogout: boolean }) {
  await connection();

  let hourly: Record<string, number>;
  try {
    hourly = await readHourlyVisits();
  } catch (error) {
    console.error('[narrua] Falha ao ler visitas:', error);
    return (
      <p className="visit-admin-note" role="alert">
        Não foi possível ler as visitas agora. Tente atualizar daqui a pouco.
      </p>
    );
  }

  const summary = summarizeVisits(hourly);

  return (
    <>
      {!isVisitStoreConfigured() && (
        <p className="visit-admin-note is-warning">
          Modo de teste: as visitas ficam só na memória deste computador e apagam-se ao
          reiniciar o servidor.
        </p>
      )}

      <section className="visit-totals" aria-label="Resumo">
        <VisitTotal label="Hoje" value={summary.today} />
        <VisitTotal label="Ontem" value={summary.yesterday} />
        <VisitTotal label="Últimos 7 dias" value={summary.lastSevenDays} />
        <VisitTotal label="Total" value={summary.total} highlight />
      </section>

      <p className="visit-admin-note">
        {summary.firstDay
          ? `A contar desde ${formatDay(summary.firstDay)}. Horas de Lisboa. Cada abertura do menu conta como uma visita.`
          : 'Ainda não há visitas registadas. Abra o menu para ver a primeira.'}
      </p>

      {summary.total > 0 && (
        <>
          <section className="visit-highlights" aria-label="Destaques">
            {summary.busiestWeekday && (
              <p className="visit-highlight">
                <span className="visit-highlight-label">Dia da semana mais forte</span>
                <strong>{summary.busiestWeekday.label}</strong>
              </p>
            )}
            {summary.busiestHour && (
              <p className="visit-highlight">
                <span className="visit-highlight-label">Hora mais forte</span>
                <strong>{summary.busiestHour.label}</strong>
              </p>
            )}
          </section>

          <VisitBreakdown title="Por hora do dia" rows={summary.hours} />
          <VisitBreakdown title="Por dia da semana" rows={summary.weekdays} />
          <VisitBreakdown title="Momentos com mais visitas" rows={summary.busiestSlots} />
          <VisitBreakdown title="Dia a dia" rows={summary.days} />
        </>
      )}

      <footer className="visit-admin-actions">
        <RefreshButton />
        {canLogout && (
          <form action={logoutAdmin}>
            <button type="submit" className="admin-secondary-action">
              Sair
            </button>
          </form>
        )}
      </footer>
    </>
  );
}

function VisitTotal({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`visit-total${highlight ? ' is-highlight' : ''}`}>
      <span className="visit-total-label">{label}</span>
      <span className="visit-total-value">{numberFormat.format(value)}</span>
    </div>
  );
}

function VisitBreakdown({ title, rows }: { title: string; rows: CountRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="visit-breakdown">
      <h2 className="visit-breakdown-title">{title}</h2>
      <ul className="visit-breakdown-list">
        {rows.map((row) => (
          <li
            key={row.label}
            className={`visit-breakdown-row${row.count === max && row.count > 0 ? ' is-peak' : ''}`}
          >
            <span className="visit-breakdown-label">{row.label}</span>
            <span className="visit-breakdown-meter" aria-hidden="true">
              <span
                className="visit-breakdown-fill"
                style={{ width: `${(row.count / max) * 100}%` }}
              />
            </span>
            <span className="visit-breakdown-count">{numberFormat.format(row.count)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
