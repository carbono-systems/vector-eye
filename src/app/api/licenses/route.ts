import { NextResponse } from 'next/server';
import { getDb, schema } from '@/db';

export const dynamic = 'force-dynamic';

export interface LicenseItem {
  id: string;
  userEmail: string;
  providerName: string;
  category: string;
  cost: number;
  renewalDate: string;
  status: string;
  tenantId: string;
}

let mockLicenses: LicenseItem[] = [
  {
    id: 'lic-001',
    userEmail: 'alex.rivera@vectoreye.io',
    providerName: 'GitHub Enterprise',
    category: 'Developer Tools',
    cost: 42.00,
    renewalDate: '2026-09-01',
    status: 'active',
    tenantId: 'tenant_default_01',
  },
  {
    id: 'lic-002',
    userEmail: 'maria.santos@vectoreye.io',
    providerName: 'Figma Pro',
    category: 'Design & Creative',
    cost: 75.00,
    renewalDate: '2026-08-15',
    status: 'active',
    tenantId: 'tenant_default_01',
  },
  {
    id: 'lic-003',
    userEmail: 'dev.lead@vectoreye.io',
    providerName: 'OpenAI Enterprise API',
    category: 'Productivity & AI',
    cost: 350.00,
    renewalDate: '2026-08-20',
    status: 'active',
    tenantId: 'tenant_default_01',
  },
];

export async function GET() {
  try {
    const db = getDb();
    if (db) {
      const licensesData = await db.query.licenses.findMany({
        with: {
          user: true,
          provider: true,
        },
      });

      const formatted = licensesData.map((l) => ({
        id: l.id,
        userEmail: l.user?.email || 'unassigned@vectoreye.io',
        providerName: l.provider?.name || 'SaaS Provider',
        category: l.provider?.category || 'General',
        cost: parseFloat(l.cost),
        renewalDate: new Date(l.renewalDate).toISOString().split('T')[0],
        status: l.status,
        tenantId: l.tenantId,
      }));

      return NextResponse.json({ success: true, licenses: formatted, source: 'supabase_drizzle' });
    }
  } catch (error) {
    console.warn('[Drizzle Query Fallback]:', error);
  }

  return NextResponse.json({ success: true, licenses: mockLicenses, source: 'local_fallback' });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const db = getDb();

    if (db) {
      let existingUser = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.email, body.userEmail),
      });

      if (!existingUser) {
        const [newUser] = await db
          .insert(schema.users)
          .values({
            email: body.userEmail,
            role: 'user',
            status: 'active',
            tenantId: body.tenantId || 'tenant_default_01',
          })
          .returning();
        existingUser = newUser;
      }

      let existingProvider = await db.query.saasProviders.findFirst({
        where: (provs, { eq }) => eq(provs.name, body.providerName),
      });

      if (!existingProvider) {
        const [newProv] = await db
          .insert(schema.saasProviders)
          .values({
            name: body.providerName,
            category: body.category || 'General',
            status: 'active',
            tenantId: body.tenantId || 'tenant_default_01',
          })
          .returning();
        existingProvider = newProv;
      }

      const [insertedLicense] = await db
        .insert(schema.licenses)
        .values({
          userId: existingUser.id,
          providerId: existingProvider.id,
          cost: String(body.cost || 50),
          renewalDate: new Date(body.renewalDate || Date.now() + 30 * 24 * 60 * 60 * 1000),
          status: body.status || 'active',
          tenantId: body.tenantId || 'tenant_default_01',
        })
        .returning();

      return NextResponse.json({
        success: true,
        license: {
          id: insertedLicense.id,
          userEmail: existingUser.email,
          providerName: existingProvider.name,
          category: existingProvider.category,
          cost: parseFloat(insertedLicense.cost),
          renewalDate: new Date(insertedLicense.renewalDate).toISOString().split('T')[0],
          status: insertedLicense.status,
          tenantId: insertedLicense.tenantId,
        },
        source: 'supabase_drizzle',
      }, { status: 201 });
    }

    const newLicense: LicenseItem = {
      id: `lic-${Date.now().toString().slice(-4)}`,
      userEmail: body.userEmail || 'user@vectoreye.io',
      providerName: body.providerName || 'Generic SaaS',
      category: body.category || 'General',
      cost: parseFloat(body.cost) || 0,
      renewalDate: body.renewalDate || new Date().toISOString().split('T')[0],
      status: body.status || 'active',
      tenantId: body.tenantId || 'tenant_default_01',
    };
    mockLicenses.unshift(newLicense);
    return NextResponse.json({ success: true, license: newLicense, source: 'local_fallback' }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
