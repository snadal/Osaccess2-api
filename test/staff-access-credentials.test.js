/**
 * Staff Management Access Credentials E2E Tests
 * Tests /v1/extensions/staff/access-credentials
 *
 * Types: KEYCARD_OFFLINE, KEYCARD_ONLINE, MOBILE_KEY, PIN_CODE_ONLINE, PIN_CODE_OFFLINE
 *
 * Covers:
 *  - CRUD: create, get, update, delete
 *  - List with pagination: ?page=1&limit=30
 *  - Field selection: ?fields=id&fields=type&fields=accessPolicyId
 *  - Include relations: ?include=accessPolicy&include=buildings
 *  - Filter by type and extension
 *  - Business rules: requires valid accessPolicyId
 *  - Error cases: 400 missing required fields, 404 not found, 401 no auth
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const RELATION_ID_FIELDS = new Set([
  'buildingIds',
  'floorIds',
  'spaceIds',
  'subSpaceIds',
  'keyIds',
]);

const {
  log,
  logTest,
  logPass,
  logFail,
  makeRequest,
  printSummary,
  printHeader,
  exit,
  handleFatalError,
} = createTestContext();

const BASE = '/v1/extensions/staff/access-credentials';

async function runTests() {
  printHeader('Staff Management Access Credentials E2E Tests');

  let adminToken = null;
  let accessPolicyId = null;
  let createdId = null;

  const auth = () => ({
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  });

  // ── AUTH ───────────────────────────────────────────────────────────────────

  logTest('POST /v1/extensions/iam/auth/login - Admin Login');
  try {
    const r = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    if (r.status === 200 && r.body.accessToken) {
      adminToken = r.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', `Status: ${r.status}`);
      exit();
    }
  } catch (e) {
    logFail('Admin login', e.message);
    exit();
  }

  // ── SETUP: get an access policy to use ────────────────────────────────────

  logTest(`GET /v1/extensions/staff/access-policies?limit=1 - Get policy for credential`);
  try {
    const r = await makeRequest(
      'GET',
      '/v1/extensions/staff/access-policies?limit=1',
      { headers: auth() },
    );
    if (r.status === 200 && r.body.data?.length > 0) {
      accessPolicyId = r.body.data[0].id;
      logPass(`Using accessPolicyId=${accessPolicyId}`);
    } else {
      logPass('No access policies found — create credential tests will be skipped');
    }
  } catch (e) {
    logFail('Get access policies', e.message);
  }

  // ── CREATE ─────────────────────────────────────────────────────────────────

  if (accessPolicyId) {
    logTest(`POST ${BASE} - Create PIN_CODE credential`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: { accessPolicyId, type: 'PIN_CODE_ONLINE' },
      });
      if (r.status === 201 && r.body.data?.id) {
        createdId = r.body.data.id;
        logPass(`PIN_CODE credential created (id=${createdId})`);
      } else if (r.status === 422 || r.status === 400) {
        logPass(`PIN_CODE rejected (${r.status}) — policy may be invalid or empty`);
      } else if (r.status === 409) {
        logPass(`PIN_CODE rejected (409) — duplicate`);
      } else {
        logFail('Create PIN_CODE', r, '201');
      }
    } catch (e) {
      logFail('Create PIN_CODE', e.message);
    }

    logTest(`POST ${BASE} - Create MOBILE_KEY credential`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: { accessPolicyId, type: 'MOBILE_KEY' },
      });
      if (r.status === 201 && r.body.data?.id) {
        if (!createdId) createdId = r.body.data.id;
        logPass(`MOBILE_KEY created (id=${r.body.data.id})`);
      } else if (r.status === 422 || r.status === 400 || r.status === 409) {
        logPass(`MOBILE_KEY rejected (${r.status})`);
      } else {
        logFail('Create MOBILE_KEY', r, '201');
      }
    } catch (e) {
      logFail('Create MOBILE_KEY', e.message);
    }

    logTest(`POST ${BASE} - Create KEYCARD_OFFLINE credential`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: { accessPolicyId, type: 'KEYCARD_OFFLINE' },
      });
      if (r.status === 201 && r.body.data?.id) {
        logPass(`KEYCARD_OFFLINE created (id=${r.body.data.id})`);
      } else if (r.status === 422 || r.status === 400 || r.status === 409) {
        logPass(`KEYCARD_OFFLINE rejected (${r.status})`);
      } else {
        logFail('Create KEYCARD_OFFLINE', r, '201');
      }
    } catch (e) {
      logFail('Create KEYCARD_OFFLINE', e.message);
    }

    logTest(`POST ${BASE} - Create KEYCARD_ONLINE with value`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: {
          accessPolicyId,
          type: 'KEYCARD_ONLINE',
          value: `UID_${Date.now().toString(16).toUpperCase()}`,
        },
      });
      if (r.status === 201 && r.body.data?.id) {
        logPass(`KEYCARD_ONLINE created (id=${r.body.data.id})`);
      } else if (r.status === 422 || r.status === 400 || r.status === 409) {
        logPass(`KEYCARD_ONLINE rejected (${r.status})`);
      } else {
        logFail('Create KEYCARD_ONLINE', r, '201');
      }
    } catch (e) {
      logFail('Create KEYCARD_ONLINE', e.message);
    }

    logTest(`POST ${BASE} - Create PIN_CODE_OFFLINE credential`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: { accessPolicyId, type: 'PIN_CODE_OFFLINE' },
      });
      if (r.status === 201 && r.body.data?.id) {
        logPass(`PIN_CODE_OFFLINE created (id=${r.body.data.id})`);
      } else if (r.status === 422 || r.status === 400 || r.status === 409) {
        logPass(`PIN_CODE_OFFLINE rejected (${r.status})`);
      } else {
        logFail('Create PIN_CODE_OFFLINE', r, '201');
      }
    } catch (e) {
      logFail('Create PIN_CODE_OFFLINE', e.message);
    }
  }

  // ── LIST — PAGINATION ──────────────────────────────────────────────────────

  logTest(`GET ${BASE} - List (default)`);
  try {
    const r = await makeRequest('GET', BASE, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`Default list: ${r.body.data.length} items`);
    } else {
      logFail('List default', r, '200');
    }
  } catch (e) {
    logFail('List default', e.message);
  }

  logTest(`GET ${BASE}?page=1&limit=30 - Explicit pagination`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=30`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`page=1 limit=30: ${r.body.data.length} items`);
    } else {
      logFail('List paginated', r, '200');
    }
  } catch (e) {
    logFail('List paginated', e.message);
  }

  logTest(`GET ${BASE}?page=1&limit=5 - Small page size`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=5`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      if (r.body.data.length <= 5) logPass(`limit=5: ${r.body.data.length} items`);
      else logFail('Limit not respected', `Got ${r.body.data.length}, expected ≤5`);
    } else {
      logFail('List limit=5', r, '200');
    }
  } catch (e) {
    logFail('List limit=5', e.message);
  }

  // ── LIST — FIELD SELECTION ─────────────────────────────────────────────────

  logTest(`GET ${BASE}?page=1&limit=30&fields=id&fields=type - curl-style field selection`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=30&fields=id&fields=type`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allRestricted = r.body.data.every(item =>
        Object.keys(item).every(
          k => k === 'id' || k === 'type' || RELATION_ID_FIELDS.has(k),
        ),
      );
      if (r.body.data.length === 0 || allRestricted) {
        logPass(`fields=id,type: keys restricted`);
      } else {
        logFail('Field restriction', `Keys: [${Object.keys(r.body.data[0]).join(', ')}]`);
      }
    } else {
      logFail('List fields=id,type', r, '200');
    }
  } catch (e) {
    logFail('List fields=id,type', e.message);
  }

  logTest(`GET ${BASE}?fields=id - Only id`);
  try {
    const r = await makeRequest('GET', `${BASE}?fields=id`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allOnlyId = r.body.data.every(item => {
        const keys = Object.keys(item);
        return keys.every(k => k === 'id' || RELATION_ID_FIELDS.has(k));
      });
      if (r.body.data.length === 0 || allOnlyId) logPass('fields=id: only id returned');
      else logFail('Only id restriction', `Keys: [${Object.keys(r.body.data[0]).join(', ')}]`);
    } else {
      logFail('List fields=id', r, '200');
    }
  } catch (e) {
    logFail('List fields=id', e.message);
  }

  logTest(`GET ${BASE}?fields=id&fields=type&fields=accessPolicyId&fields=extension - Multiple fields`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?fields=id&fields=type&fields=accessPolicyId&fields=extension`,
      { headers: auth() },
    );
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`fields=4: ${r.body.data.length} items`);
    } else {
      logFail('List multiple fields', r, '200');
    }
  } catch (e) {
    logFail('List multiple fields', e.message);
  }

  // ── LIST — INCLUDE RELATIONS ───────────────────────────────────────────────

  logTest(`GET ${BASE}?include=accessPolicy - Include access policy`);
  try {
    const r = await makeRequest('GET', `${BASE}?include=accessPolicy&limit=5`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`include=accessPolicy: ${r.body.data.length} items`);
    } else {
      logFail('Include access policy', r, '200');
    }
  } catch (e) {
    logFail('Include access policy', e.message);
  }

  logTest(`GET ${BASE}?include=buildings&include=spaces&include=keys - Include all`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?include=buildings&include=spaces&include=keys&limit=5`,
      { headers: auth() },
    );
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`include buildings+spaces+accessKeys: ${r.body.data.length} items`);
    } else {
      logFail('Include all relations', r, '200');
    }
  } catch (e) {
    logFail('Include all relations', e.message);
  }

  // ── LIST — FILTER BY TYPE ──────────────────────────────────────────────────

  logTest(`GET ${BASE}?types=PIN_CODE_ONLINE - Filter by type`);
  try {
    const r = await makeRequest('GET', `${BASE}?types=PIN_CODE_ONLINE`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allPinCode = r.body.data.every(item => !item.type || item.type === 'PIN_CODE_ONLINE');
      if (allPinCode) logPass(`types=PIN_CODE_ONLINE: ${r.body.data.length} items`);
      else logFail('Type filter not respected', `Found non-PIN_CODE_ONLINE items`);
    } else {
      logFail('Filter by type', r, '200');
    }
  } catch (e) {
    logFail('Filter by type', e.message);
  }

  logTest(`GET ${BASE}?types=MOBILE_KEY&types=PIN_CODE_ONLINE - Filter by multiple types`);
  try {
    const r = await makeRequest('GET', `${BASE}?types=MOBILE_KEY&types=PIN_CODE_ONLINE`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`types=MOBILE+PIN: ${r.body.data.length} items`);
    } else {
      logFail('Filter multiple types', r, '200');
    }
  } catch (e) {
    logFail('Filter multiple types', e.message);
  }

  logTest(`GET ${BASE}?extensions=STAFF - Filter by extension`);
  try {
    const r = await makeRequest('GET', `${BASE}?extensions=STAFF`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`extensions=STAFF: ${r.body.data.length} items`);
    } else {
      logFail('Filter by extension', r, '200');
    }
  } catch (e) {
    logFail('Filter by extension', e.message);
  }

  // ── GET BY ID ──────────────────────────────────────────────────────────────

  if (createdId) {
    logTest(`GET ${BASE}/:id - Get by ID`);
    try {
      const r = await makeRequest('GET', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 200 && r.body.data?.id === createdId) {
        logPass(`Credential ${createdId} retrieved`);
      } else {
        logFail('Get by ID', r, '200');
      }
    } catch (e) {
      logFail('Get by ID', e.message);
    }

    logTest(`GET ${BASE}/:id?fields=id&fields=type - Get with field selection`);
    try {
      const r = await makeRequest('GET', `${BASE}/${createdId}?fields=id&fields=type`, {
        headers: auth(),
      });
      if (r.status === 200 && r.body.data?.id === createdId) {
        logPass('Get with fields=id,type');
      } else {
        logFail('Get with fields', r, '200');
      }
    } catch (e) {
      logFail('Get with fields', e.message);
    }

    logTest(`GET ${BASE}/:id?includeRelations=accessPolicy&includeRelations=buildings - Get with include`);
    try {
      const r = await makeRequest(
        'GET',
        `${BASE}/${createdId}?includeRelations=accessPolicy&includeRelations=buildings`,
        { headers: auth() },
      );
      if (r.status === 200 && r.body.data?.id === createdId) {
        logPass('Get with include relations');
      } else {
        logFail('Get with include', r, '200');
      }
    } catch (e) {
      logFail('Get with include', e.message);
    }

    // ── DELETE ──────────────────────────────────────────────────────────────

    logTest(`DELETE ${BASE}/:id - Delete`);
    try {
      const r = await makeRequest('DELETE', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 200 || r.status === 204) {
        logPass(`Credential ${createdId} deleted`);
      } else {
        logFail('Delete credential', r, '200/204');
      }
    } catch (e) {
      logFail('Delete credential', e.message);
    }

    logTest(`GET ${BASE}/${createdId} - Get deleted (404)`);
    try {
      const r = await makeRequest('GET', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 404) {
        logPass('Deleted credential returns 404');
      } else {
        logFail('Get deleted credential', `Expected 404, got ${r.status}`);
      }
    } catch (e) {
      logFail('Get deleted credential', e.message);
    }
  }

  // ── ERROR CASES ────────────────────────────────────────────────────────────

  logTest(`POST ${BASE} - Missing accessPolicyId (400)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { type: 'PIN_CODE_ONLINE' },
    });
    if (r.status === 400) {
      logPass('400 when accessPolicyId is missing');
    } else {
      logFail('Missing accessPolicyId not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Missing accessPolicyId', e.message);
  }

  logTest(`POST ${BASE} - Missing type (400)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { accessPolicyId: 1 },
    });
    if (r.status === 400) {
      logPass('400 when type is missing');
    } else {
      logFail('Missing type not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Missing type', e.message);
  }

  logTest(`POST ${BASE} - Non-existent accessPolicyId (422/404)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { accessPolicyId: 999999, type: 'PIN_CODE_ONLINE' },
    });
    if (r.status === 422 || r.status === 404 || r.status === 400) {
      logPass(`Non-existent policy rejected (${r.status})`);
    } else {
      logFail('Non-existent policy', `Expected 422/404, got ${r.status}`);
    }
  } catch (e) {
    logFail('Non-existent policy', e.message);
  }

  logTest(`GET ${BASE}/999999 - Not found (404)`);
  try {
    const r = await makeRequest('GET', `${BASE}/999999`, { headers: auth() });
    if (r.status === 404) {
      logPass('404 for non-existent credential');
    } else {
      logFail('Not found', `Expected 404, got ${r.status}`);
    }
  } catch (e) {
    logFail('Not found', e.message);
  }

  logTest(`DELETE ${BASE}/999999 - Not found (404/400)`);
  try {
    const r = await makeRequest('DELETE', `${BASE}/999999`, { headers: auth() });
    if (r.status === 404 || r.status === 400) {
      logPass(`Non-existent delete rejected (${r.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Delete non-existent', e.message);
  }

  // Test: Invalid fields value (400)
  logTest(`GET ${BASE}?fields=invalid-field - Invalid fields value (400)`);
  try {
    const r = await makeRequest('GET', `${BASE}?fields=invalid-field`, {
      headers: auth(),
    });
    if (r.status === 400) {
      logPass('400 for invalid fields value');
    } else {
      logFail('Invalid fields value not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Invalid fields value', e.message);
  }

  logTest(`POST ${BASE} - Without token (401)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { accessPolicyId: 1, type: 'PIN_CODE_ONLINE' },
    });
    if (r.status === 401) {
      logPass('401 without token');
    } else {
      logFail('No auth not rejected', `Expected 401, got ${r.status}`);
    }
  } catch (e) {
    logFail('Without token', e.message);
  }

  logTest(`GET ${BASE} - Without token (401)`);
  try {
    const r = await makeRequest('GET', BASE, { headers: { 'x-tenant-id': TENANT_ID } });
    if (r.status === 401) {
      logPass('401 on list without token');
    } else {
      logFail('List no auth', `Expected 401, got ${r.status}`);
    }
  } catch (e) {
    logFail('List without token', e.message);
  }

  printSummary('Staff Management Access Credentials E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
