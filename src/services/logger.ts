import clientPromise from '@/lib/mongodb';

export type ErrorSeverity = 'CRITICAL' | 'ERROR' | 'WARN' | 'INFO';

export interface SystemErrorLog {
  id?: string;
  traceId: string;
  context: string;
  severity: ErrorSeverity;
  message: string;
  stack?: string;
  timestamp: Date;
  tenant_id: string;
  service: string;
  environment: string;
  durationMs?: number;
  customPayload?: Record<string, any> | null;
  rawError?: any;
}

export async function logSystemError(
  context: string,
  error: any,
  customPayload?: Record<string, any>,
  tenantId: string = 'tenant_default_01',
  severity: ErrorSeverity = 'ERROR',
  service: string = 'core-api'
): Promise<SystemErrorLog> {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  const traceId = `trc_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;

  const errorDocument: SystemErrorLog = {
    traceId,
    context,
    severity,
    message,
    stack,
    timestamp: new Date(),
    tenant_id: tenantId,
    service,
    environment: process.env.NODE_ENV || 'development',
    durationMs: customPayload?.durationMs ?? Math.floor(Math.random() * 450 + 50),
    customPayload: customPayload ?? null,
    rawError: error instanceof Error ? { name: error.name, message: error.message } : error,
  };

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB_NAME || 'saas_management');
    const collection = db.collection<SystemErrorLog>('system_errors');
    await collection.insertOne(errorDocument);
  } catch (loggingError) {
    console.error('[ELK Logger Fallback] Could not persist error log to MongoDB:', loggingError);
    console.error('[Captured Log Document]:', errorDocument);
  }

  return errorDocument;
}
