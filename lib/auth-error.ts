function extractErrorDetails(error: unknown): { code: string; message: string } {
  if (!error || typeof error !== 'object') {
    return { code: '', message: '' };
  }

  const err = error as {
    code?: unknown;
    message?: unknown;
    cause?: unknown;
    errors?: unknown[];
  };

  let code = typeof err.code === 'string' ? err.code : '';
  let message = typeof err.message === 'string' ? err.message : '';

  if ((!code || !message) && Array.isArray(err.errors) && err.errors.length > 0) {
    const nested = extractErrorDetails(err.errors[0]);
    code = code || nested.code;
    message = message || nested.message;
  }

  if ((!code || !message) && err.cause) {
    const nested = extractErrorDetails(err.cause);
    code = code || nested.code;
    message = message || nested.message;
  }

  return { code, message };
}

export function classifyDatabaseError(error: unknown, fallback: string): string {
  const { code, message } = extractErrorDetails(error);
  const lowerMsg = message.toLowerCase();

  if (message.includes('DATABASE_URL')) {
    return 'Server database is not configured (missing DATABASE_URL).';
  }
  if (code === '42P01' || code === '42703') {
    return 'Database schema is not initialized (run supabase/schema.sql).';
  }
  if (code === '42501') {
    return 'Database permission or RLS policy blocked the request.';
  }
  if (code === '23503') {
    return 'Database foreign key error on profiles (update schema to remove auth.users constraint).';
  }
  if (code === '23502') {
    return 'Database not-null constraint error (run supabase/schema.sql).';
  }
  if (code === '28P01' || code === '28000') {
    return 'Database authentication failed (check DATABASE_URL credentials).';
  }
  if (
    code === 'ENETUNREACH' ||
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    code === 'EAI_AGAIN' ||
    code === 'ENOTFOUND'
  ) {
    return 'Unable to connect to database server (on Vercel, use the IPv4 Supabase Pooler URL).';
  }
  if (
    code === 'SELF_SIGNED_CERT_IN_CHAIN' ||
    code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
    lowerMsg.includes('certificate')
  ) {
    return 'Database SSL connection failed.';
  }

  return fallback;
}
