import { isAutomatedRequest } from '../request-filter';
import { recordVisit } from '../visit-stats';

export async function POST(request: Request) {
  if (isAutomatedRequest(request)) {
    return new Response(null, { status: 204 });
  }

  try {
    await recordVisit();
  } catch (error) {
    console.error('[narrua] Falha ao registar visita:', error);
  }

  return new Response(null, { status: 204 });
}
