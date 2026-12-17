import { NextResponse } from 'next/server';
import { logSystemError, SystemErrorLog, ErrorSeverity } from '@/services/logger';

export const dynamic = 'force-dynamic';

// Comprehensive mock repository of ELK telemetry log records for instant interactive preview
const initialLogs: SystemErrorLog[] = [
  {
    traceId: 'trc_9a1x8z_1722381200000',
    context: 'SUPABASE_RLS_VIOLATION',
    severity: 'CRITICAL',
    service: 'auth-vault',
    environment: 'production',
    message: 'Row Level Security policy blocked unauthorized query execution on table `users`',
    stack: 'Error: RLS_POLICY_DENIED\n    at SupabaseClient.from (/app/db/supabase.ts:89)\n    at async fetchTenantUserData (/app/api/users/route.ts:34)\n    at async ServerRoute (/app/api/users/route.ts:12)',
    timestamp: new Date(Date.now() - 120000),
    tenant_id: 'tenant_default_01',
    durationMs: 840,
    customPayload: { table: 'users', action: 'SELECT', attemptedTenant: 'tenant_unauthorized_99', dbUser: 'authenticated' },
  },
  {
    traceId: 'trc_4b2y9w_1722380800000',
    context: 'DRIZZLE_PG_TIMEOUT',
    severity: 'ERROR',
    service: 'postgres-pool',
    environment: 'production',
    message: 'PostgreSQL connection pool exhausted (max 20 clients reached) under heavy load',
    stack: 'Error: ConnectionPoolExhausted\n    at PostgresDriver.connect (/node_modules/postgres/src/index.js:142)\n    at async DrizzleClient.execute (/app/db/schema.ts:120)',
    timestamp: new Date(Date.now() - 450000),
    tenant_id: 'tenant_default_01',
    durationMs: 5000,
    customPayload: { activeClients: 20, waitingInQueue: 14, host: 'aws-0-us-east-1.pooler.supabase.com' },
  },
  {
    traceId: 'trc_7c3z0v_1722380100000',
    context: 'STRIPE_WEBHOOK_FAIL',
    severity: 'WARN',
    service: 'billing-engine',
    environment: 'production',
    message: 'Webhook signature validation failed: v1 signature header does not match computed secret',
    stack: 'Error: InvalidSignature\n    at Stripe.webhooks.constructEvent (/node_modules/stripe/lib/Webhooks.js:55)\n    at async POST (/app/api/webhooks/stripe/route.ts:24)',
    timestamp: new Date(Date.now() - 1200000),
    tenant_id: 'tenant_default_01',
    durationMs: 120,
    customPayload: { webhookEvent: 'customer.subscription.updated', stripeIp: '54.187.205.235' },
  },
  {
    traceId: 'trc_1d4a1u_1722378900000',
    context: 'MONGODB_CONNECT_RETRY',
    severity: 'WARN',
    service: 'telemetry-logger',
    environment: 'production',
    message: 'MongoDB connection socket closed unexpectedly. Attempting reconnection 2 of 5',
    stack: 'MongoNetworkError: connection 5 to cluster0.mongodb.net timed out\n    at Connection.onTimeout (/node_modules/mongodb/lib/cmap/connection.js:192)',
    timestamp: new Date(Date.now() - 2800000),
    tenant_id: 'tenant_default_01',
    durationMs: 3200,
    customPayload: { cluster: 'cluster0.mongodb.net', retryCount: 2 },
  },
  {
    traceId: 'trc_8e5b2t_1722375000000',
    context: 'JWT_TOKEN_EXPIRED',
    severity: 'INFO',
    service: 'auth-vault',
    environment: 'production',
    message: 'User session bearer token expired during refresh handshake',
    stack: 'TokenExpiredError: jwt expired at 2026-07-30T22:30:00Z\n    at verifyJwtToken (/app/lib/auth.ts:42)',
    timestamp: new Date(Date.now() - 5400000),
    tenant_id: 'tenant_default_01',
    durationMs: 45,
    customPayload: { userId: 'usr_88219', exp: 1722378600 },
  },
  {
    traceId: 'trc_3f6c3s_1722371000000',
    context: 'MEMORY_HEAP_SPIKE',
    severity: 'CRITICAL',
    service: 'serverless-edge',
    environment: 'production',
    message: 'V8 heap memory usage exceeded 85% threshold (412MB / 512MB limit)',
    stack: 'RangeError: Heap out of memory allocation near limit\n    at Object.allocateRaw (/app/services/analytics.ts:210)',
    timestamp: new Date(Date.now() - 9600000),
    tenant_id: 'tenant_default_01',
    durationMs: 1450,
    customPayload: { heapUsedMB: 412, heapTotalMB: 512, rssMB: 680 },
  },
];

let globalLogsRepo: SystemErrorLog[] = [...initialLogs];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.toLowerCase() || '';
  const severity = searchParams.get('severity') || 'ALL';
  const service = searchParams.get('service') || 'ALL';

  let filtered = globalLogsRepo;

  if (severity !== 'ALL') {
    filtered = filtered.filter((l) => l.severity === severity);
  }

  if (service !== 'ALL') {
    filtered = filtered.filter((l) => l.service === service);
  }

  if (q) {
    filtered = filtered.filter(
      (l) =>
        l.message.toLowerCase().includes(q) ||
        l.context.toLowerCase().includes(q) ||
        l.service.toLowerCase().includes(q) ||
        l.traceId.toLowerCase().includes(q) ||
        l.tenant_id.toLowerCase().includes(q) ||
        (l.stack && l.stack.toLowerCase().includes(q))
    );
  }

  // Calculate ELK style aggregations
  const totalCount = filtered.length;
  const criticalCount = globalLogsRepo.filter((l) => l.severity === 'CRITICAL').length;
  const errorCount = globalLogsRepo.filter((l) => l.severity === 'ERROR').length;
  const warnCount = globalLogsRepo.filter((l) => l.severity === 'WARN').length;
  const infoCount = globalLogsRepo.filter((l) => l.severity === 'INFO').length;

  const serviceBreakdown = globalLogsRepo.reduce((acc, log) => {
    acc[log.service] = (acc[log.service] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return NextResponse.json({
    success: true,
    logs: filtered,
    aggregations: {
      totalCount: globalLogsRepo.length,
      filteredCount: totalCount,
      bySeverity: { CRITICAL: criticalCount, ERROR: errorCount, WARN: warnCount, INFO: infoCount },
      byService: serviceBreakdown,
      avgLatencyMs: Math.round(
        globalLogsRepo.reduce((acc, l) => acc + (l.durationMs || 0), 0) / globalLogsRepo.length
      ),
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const scenario = body.scenario || 'CUSTOM';

    let context = 'SYSTEM_SIMULATION';
    let message = 'Simulated platform monitoring event';
    let severity: ErrorSeverity = 'ERROR';
    let service = 'core-api';
    let payload: Record<string, any> = { triggeredBy: 'ELK Kibana Simulator' };

    switch (scenario) {
      case 'SUPABASE_RLS':
        context = 'SUPABASE_RLS_VIOLATION';
        severity = 'CRITICAL';
        service = 'auth-vault';
        message = 'Supabase row-level policy violation: Access to tenant record denied';
        payload = { table: 'saas_providers', queryTenant: 'tenant_cross_attack', userRole: 'user' };
        break;
      case 'DRIZZLE_TIMEOUT':
        context = 'DRIZZLE_PG_TIMEOUT';
        severity = 'ERROR';
        service = 'postgres-pool';
        message = 'Drizzle ORM query failed to acquire PostgreSQL pool connection within 5000ms';
        payload = { poolSize: 20, activeConnections: 20, query: 'SELECT * FROM licenses WHERE tenant_id = $1' };
        break;
      case 'STRIPE_WEBHOOK':
        context = 'STRIPE_WEBHOOK_FAIL';
        severity = 'WARN';
        service = 'billing-engine';
        message = 'Stripe webhook payment intent failed signature challenge';
        payload = { webhookId: 'evt_stripe_9921', headerSig: 't=1722380000,v1=invalid_sig' };
        break;
      case 'MEMORY_HEAP':
        context = 'MEMORY_HEAP_SPIKE';
        severity = 'CRITICAL';
        service = 'serverless-edge';
        message = 'CRITICAL: Edge lambda function approaching Out Of Memory threshold (92% heap)';
        payload = { heapUsed: '470MB', heapLimit: '512MB', gcTriggered: true };
        break;
      default:
        context = body.context || 'CUSTOM_PLATFORM_ERROR';
        message = body.message || 'Custom user generated error simulation';
        severity = body.severity || 'ERROR';
        service = body.service || 'custom-worker';
        break;
    }

    const testError = new Error(message);
    const loggedRecord = await logSystemError(
      context,
      testError,
      payload,
      body.tenantId || 'tenant_default_01',
      severity,
      service
    );

    globalLogsRepo.unshift(loggedRecord);

    return NextResponse.json({ success: true, logged: loggedRecord }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
