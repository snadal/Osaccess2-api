/**
 * Repairs a partially restored root user in the tenant DB (local dev).
 *
 * Resolves tenant DB credentials via OSAdmin (same as runtime) unless DB_* env vars are set.
 *
 * Usage:
 *   node test/scripts/repair-root-user.js
 *   TENANT_ID=danielbarreto node test/scripts/repair-root-user.js
 */

const { Client } = require('pg');
const { ADMIN_EMAIL, TENANT_ID } = require('../config');

const email = process.env.ADMIN_EMAIL || ADMIN_EMAIL;
const tenantId = process.env.TENANT_ID || TENANT_ID;
const osadminUrl =
  process.env.OSADMIN_SERVICE_URL ||
  process.env.OSADMIN_SERVICE_URL_LOCAL ||
  'http://localhost:56210';

async function resolveDbConfig() {
  if (process.env.DB_HOST && process.env.DB_NAME) {
    return {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      user: process.env.DB_USERNAME || process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    };
  }

  const url = `${osadminUrl}/v1/extensions/osaccess/tenants/subdomain/${tenantId}`;
  const response = await fetch(url, {
    headers: {
      'x-osadmin-api-key':
        process.env.OSADMIN_INTEGRATION_API_KEY ||
        'omnitec-osaccess-osadmin-integration-api-key',
    },
  });
  if (!response.ok) {
    throw new Error(
      `OSAdmin GET tenant failed (${response.status}). Set DB_* env vars manually.`,
    );
  }

  const payload = await response.json();
  const tenant = payload?.data;
  if (!tenant?.databaseHost || !tenant?.databaseName) {
    throw new Error('OSAdmin tenant response missing database fields');
  }

  return {
    host: tenant.databaseHost,
    port: Number(tenant.databasePort || 5432),
    user: tenant.databaseUsername,
    password: tenant.databasePassword,
    database: tenant.databaseName,
    ssl: tenant.databaseSsl === true ? { rejectUnauthorized: false } : false,
  };
}

async function tryRepair(client) {
  const before = await client.query(
    `SELECT u.id, u.email, u.role_id, u.deleted_at, u.is_active, r.name AS role_name
     FROM "user" u
     LEFT JOIN "role" r ON r.id = u.role_id
     WHERE u.email = $1
     ORDER BY u.id
     LIMIT 5`,
    [email],
  );

  if (before.rowCount === 0) {
    return { found: false, before: [], after: null };
  }

  const rootRole = await client.query(
    `SELECT id, name FROM "role" WHERE LOWER(name) = 'root' LIMIT 1`,
  );

  if (rootRole.rowCount === 0) {
    throw new Error('No Root role found in "role" table');
  }

  const rootRoleId = rootRole.rows[0].id;

  await client.query(
    `UPDATE "user"
     SET deleted_at = NULL,
         is_active = true,
         role_id = $1
     WHERE email = $2`,
    [rootRoleId, email],
  );

  const after = await client.query(
    `SELECT u.id, u.email, u.role_id, u.deleted_at, u.is_active, r.name AS role_name
     FROM "user" u
     LEFT JOIN "role" r ON r.id = u.role_id
     WHERE u.email = $1
     ORDER BY u.id`,
    [email],
  );

  return { found: true, before: before.rows, after: after.rows, rootRoleId };
}

async function main() {
  const dbConfig = await resolveDbConfig();
  const client = new Client(dbConfig);

  try {
    await client.connect();
    const result = await tryRepair(client);
    if (!result.found) {
      throw new Error(`User ${email} not found in tenant DB`);
    }

    console.log(`[ok] Root user repaired for tenant "${tenantId}"`);
    console.log('Before:', JSON.stringify(result.before, null, 2));
    console.log('After:', JSON.stringify(result.after, null, 2));
  } finally {
    await client.end().catch(() => undefined);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
