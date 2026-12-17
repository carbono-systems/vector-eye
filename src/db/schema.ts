import { pgTable, text, uuid, numeric, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('user'),
  status: text('status').notNull().default('active'),
  tenantId: text('tenant_id').default('tenant_default_01').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const saasProviders = pgTable('saas_providers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  status: text('status').notNull().default('active'),
  tenantId: text('tenant_id').default('tenant_default_01').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const licenses = pgTable('licenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  providerId: uuid('provider_id')
    .notNull()
    .references(() => saasProviders.id, { onDelete: 'cascade' }),
  cost: numeric('cost', { precision: 10, scale: 2 }).notNull(),
  renewalDate: timestamp('renewal_date').notNull(),
  status: text('status').notNull().default('active'),
  tenantId: text('tenant_id').default('tenant_default_01').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  licenses: many(licenses),
}));

export const saasProvidersRelations = relations(saasProviders, ({ many }) => ({
  licenses: many(licenses),
}));

export const licensesRelations = relations(licenses, ({ one }) => ({
  user: one(users, {
    fields: [licenses.userId],
    references: [users.id],
  }),
  provider: one(saasProviders, {
    fields: [licenses.providerId],
    references: [saasProviders.id],
  }),
}));
