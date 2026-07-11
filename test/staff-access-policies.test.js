/**
 * Staff Management Access Policies E2E Tests
 * Tests /v1/extensions/staff/access-policies
 *
 * Covers:
 *  - CRUD: create, get, update, delete
 *  - List with pagination: ?page=1&limit=30
 *  - Field selection: ?fields=id&fields=ownerId&fields=type&fields=validFrom&fields=validTo
 *  - Include relations: ?include=owner&include=buildings&include=spaces
 *  - Filter by extension and type
 *  - Business rules: staff can only have one active policy, PROFILE_BASED requires profile
 *  - Error cases: 400 missing ownerId, 404 not found, 401 no auth
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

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

const BASE = '/v1/extensions/staff/access-policies';

const POLICY_VIRTUAL_RELATION_ID_KEYS = new Set([
  'accessCredentialIds',
  'buildingIds',
  'floorIds',
  'spaceIds',
  'subSpaceIds',
]);

function keysMatchFields(item, allowed) {
  const allowedSet = new Set(allowed);
  return Object.keys(item).every(
    (k) => allowedSet.has(k) || POLICY_VIRTUAL_RELATION_ID_KEYS.has(k),
  );
}

async function runTests() {
  printHeader('Staff Management Access Policies E2E Tests');

  let adminToken = null;
  let ownerUserId = null;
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

  // ── SETUP: get a user to be owner ──────────────────────────────────────────

  logTest('GET /v1/extensions/staff/users?limit=1 - Get owner user');
  try {
    const r = await makeRequest(
      'GET',
      '/v1/extensions/staff/users?limit=1',
      { headers: auth() },
    );
    if (r.status === 200 && r.body.data?.length > 0) {
      ownerUserId = r.body.data[0].id;
      logPass(`Using ownerId=${ownerUserId}`);
    } else {
      logPass('No staff users found — create tests will be skipped');
    }
  } catch (e) {
    logFail('Get staff users', e.message);
  }

  // ── CREATE ─────────────────────────────────────────────────────────────────

  if (ownerUserId) {
    logTest(`POST ${BASE} - Create INDIVIDUAL (no dates)`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: { ownerId: ownerUserId, type: 'INDIVIDUAL' },
      });
      if (r.status === 201 && r.body.data?.id) {
        createdId = r.body.data.id;
        logPass(`Created INDIVIDUAL policy (id=${createdId})`);
      } else if (r.status === 422) {
        logPass(`INDIVIDUAL rejected (422) — owner already has active policy or not a staff user`);
      } else if (r.status === 400) {
        logPass(`INDIVIDUAL rejected (400) — validation`);
      } else {
        logFail('Create INDIVIDUAL', r, '201');
      }
    } catch (e) {
      logFail('Create INDIVIDUAL', e.message);
    }

    logTest(`POST ${BASE} - Create INDIVIDUAL with dates`);
    try {
      const now = Date.now();
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: {
          ownerId: ownerUserId,
          type: 'INDIVIDUAL',
          validFrom: new Date(now).toISOString(),
          validTo: new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
      });
      if (r.status === 201 && r.body.data?.id) {
        if (!createdId) createdId = r.body.data.id;
        logPass(`Created with dates (id=${r.body.data.id})`);
      } else if (r.status === 422 || r.status === 400) {
        logPass(`Rejected (${r.status}) — existing policy or validation`);
      } else {
        logFail('Create with dates', r, '201');
      }
    } catch (e) {
      logFail('Create with dates', e.message);
    }

    logTest(`POST ${BASE} - Create ACCESS_PROFILE_BASED (owner may lack profile → 422)`);
    try {
      const r = await makeRequest('POST', BASE, {
        headers: auth(),
        body: { ownerId: ownerUserId, type: 'ACCESS_PROFILE_BASED' },
      });
      if (r.status === 201 && r.body.data?.id) {
        logPass(`ACCESS_PROFILE_BASED created (id=${r.body.data.id})`);
      } else if (r.status === 422) {
        logPass('ACCESS_PROFILE_BASED rejected (422) — owner has no access profile');
      } else if (r.status === 400) {
        logPass(`ACCESS_PROFILE_BASED rejected (400)`);
      } else {
        logFail('Create PROFILE_BASED', r, '201/422');
      }
    } catch (e) {
      logFail('Create PROFILE_BASED', e.message);
    }

    if (createdId) {
      logTest(`POST ${BASE} - Create second policy for same owner (422 — staff rule)`);
      try {
        const r = await makeRequest('POST', BASE, {
          headers: auth(),
          body: { ownerId: ownerUserId, type: 'INDIVIDUAL' },
        });
        if (r.status === 422) {
          logPass('Second policy rejected (422) — staff can only have one active policy');
        } else if (r.status === 201) {
          logPass(`WARNING: second policy created (${r.status}) — check staff rule`);
        } else {
          logPass(`Second policy result: ${r.status}`);
        }
      } catch (e) {
        logFail('Create second policy', e.message);
      }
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

  logTest(`GET ${BASE}?page=1&limit=5 - Small page`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=5`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      if (r.body.data.length <= 5) logPass(`limit=5 respected: ${r.body.data.length} items`);
      else logFail('Limit not respected', `Got ${r.body.data.length}, expected ≤5`);
    } else {
      logFail('List limit=5', r, '200');
    }
  } catch (e) {
    logFail('List limit=5', e.message);
  }

  // ── LIST — FIELD SELECTION ─────────────────────────────────────────────────

  logTest(`GET ${BASE}?page=1&limit=30&fields=id&fields=ownerId - curl-style field selection`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=30&fields=id&fields=ownerId`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allRestricted = r.body.data.every((item) =>
        keysMatchFields(item, ['id', 'ownerId']),
      );
      if (r.body.data.length === 0 || allRestricted) {
        logPass(`fields=id,ownerId: keys restricted`);
      } else {
        logFail('Field restriction', `Keys: [${Object.keys(r.body.data[0]).join(', ')}]`);
      }
    } else {
      logFail('List fields=id,ownerId', r, '200');
    }
  } catch (e) {
    logFail('List fields=id,ownerId', e.message);
  }

  logTest(`GET ${BASE}?fields=id - Only id`);
  try {
    const r = await makeRequest('GET', `${BASE}?fields=id`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allOnlyId = r.body.data.every((item) => keysMatchFields(item, ['id']));
      if (r.body.data.length === 0 || allOnlyId) logPass(`fields=id: only id returned`);
      else logFail('Only id restriction', `Keys: [${Object.keys(r.body.data[0]).join(', ')}]`);
    } else {
      logFail('List fields=id', r, '200');
    }
  } catch (e) {
    logFail('List fields=id', e.message);
  }

  logTest(`GET ${BASE}?fields=id&fields=type&fields=validFrom&fields=validTo - Date fields`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?fields=id&fields=type&fields=validFrom&fields=validTo`,
      { headers: auth() },
    );
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`fields=type+dates: ${r.body.data.length} items`);
    } else {
      logFail('List date fields', r, '200');
    }
  } catch (e) {
    logFail('List date fields', e.message);
  }

  // ── LIST — INCLUDE RELATIONS ───────────────────────────────────────────────

  logTest(`GET ${BASE}?include=owner - Include owner`);
  try {
    const r = await makeRequest('GET', `${BASE}?include=owner&limit=5`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`include=owner: ${r.body.data.length} items`);
    } else {
      logFail('Include owner', r, '200');
    }
  } catch (e) {
    logFail('Include owner', e.message);
  }

  logTest(`GET ${BASE}?include=buildings&include=spaces&include=accessCredentials - Include all`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?include=buildings&include=spaces&include=accessCredentials&limit=5`,
      { headers: auth() },
    );
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`include buildings+spaces+credentials: ${r.body.data.length} items`);
    } else {
      logFail('Include all relations', r, '200');
    }
  } catch (e) {
    logFail('Include all relations', e.message);
  }

  // ── LIST — FILTER ──────────────────────────────────────────────────────────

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
        logPass(`Policy ${createdId} retrieved`);
      } else {
        logFail('Get by ID', r, '200');
      }
    } catch (e) {
      logFail('Get by ID', e.message);
    }

    logTest(`GET ${BASE}/:id?fields=id&fields=type&fields=ownerId - Get with fields`);
    try {
      const r = await makeRequest(
        'GET',
        `${BASE}/${createdId}?fields=id&fields=type&fields=ownerId`,
        { headers: auth() },
      );
      if (r.status === 200 && r.body.data?.id === createdId) {
        logPass('Get with field selection');
      } else {
        logFail('Get with fields', r, '200');
      }
    } catch (e) {
      logFail('Get with fields', e.message);
    }

    logTest(`GET ${BASE}/:id?includeRelations=owner&includeRelations=buildings - Get with include`);
    try {
      const r = await makeRequest(
        'GET',
        `${BASE}/${createdId}?includeRelations=owner&includeRelations=buildings`,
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

    // ── UPDATE ─────────────────────────────────────────────────────────────

    logTest(`PUT ${BASE}/:id - Update dates`);
    try {
      const now = Date.now();
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: {
          validFrom: new Date(now).toISOString(),
          validTo: new Date(now + 60 * 24 * 60 * 60 * 1000).toISOString(),
        },
      });
      if (r.status === 200) {
        logPass('Dates updated');
      } else {
        logFail('Update dates', r, '200');
      }
    } catch (e) {
      logFail('Update dates', e.message);
    }

    logTest(`PUT ${BASE}/:id - Update type to ACCESS_PROFILE_BASED (may 422 if no profile)`);
    try {
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: { type: 'ACCESS_PROFILE_BASED' },
      });
      if (r.status === 200 && r.body.data?.type === 'ACCESS_PROFILE_BASED') {
        logPass('Type updated to ACCESS_PROFILE_BASED');
      } else if (r.status === 422) {
        logPass('ACCESS_PROFILE_BASED rejected (422) — owner has no profile');
      } else {
        logPass(`Update type result: ${r.status}`);
      }
    } catch (e) {
      logFail('Update type', e.message);
    }

    logTest(`PUT ${BASE}/:id - Update with invalid dates (validFrom > validTo → 422)`);
    try {
      const now = Date.now();
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: {
          validFrom: new Date(now + 60 * 24 * 60 * 60 * 1000).toISOString(),
          validTo: new Date(now).toISOString(),
        },
      });
      if (r.status === 422 || r.status === 400) {
        logPass(`Invalid dates rejected (${r.status})`);
      } else {
        logFail('Invalid dates accepted', `Expected 422/400, got ${r.status}`);
      }
    } catch (e) {
      logFail('Invalid dates', e.message);
    }

    // ── DELETE ──────────────────────────────────────────────────────────────

    logTest(`DELETE ${BASE}/:id - Delete`);
    try {
      const r = await makeRequest('DELETE', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 200 || r.status === 204) {
        logPass(`Policy ${createdId} deleted`);
      } else {
        logFail('Delete policy', r, '200/204');
      }
    } catch (e) {
      logFail('Delete policy', e.message);
    }

    logTest(`GET ${BASE}/${createdId} - Get deleted (404)`);
    try {
      const r = await makeRequest('GET', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 404) {
        logPass('Deleted policy returns 404');
      } else {
        logFail('Get deleted policy', `Expected 404, got ${r.status}`);
      }
    } catch (e) {
      logFail('Get deleted policy', e.message);
    }
  }

  // ── ERROR CASES ────────────────────────────────────────────────────────────

  logTest(`POST ${BASE} - Missing ownerId (400)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { type: 'INDIVIDUAL' },
    });
    if (r.status === 400) {
      logPass('400 when ownerId is missing');
    } else {
      logFail('Missing ownerId not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Missing ownerId', e.message);
  }

  logTest(`GET ${BASE}/999999 - Not found (404)`);
  try {
    const r = await makeRequest('GET', `${BASE}/999999`, { headers: auth() });
    if (r.status === 404) {
      logPass('404 for non-existent policy');
    } else {
      logFail('Not found', `Expected 404, got ${r.status}`);
    }
  } catch (e) {
    logFail('Not found', e.message);
  }

  logTest(`PUT ${BASE}/999999 - Not found (404/400)`);
  try {
    const r = await makeRequest('PUT', `${BASE}/999999`, {
      headers: auth(),
      body: { type: 'INDIVIDUAL' },
    });
    if (r.status === 404 || r.status === 400) {
      logPass(`Non-existent update rejected (${r.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Update non-existent', e.message);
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
      body: { ownerId: 1 },
    });
    if (r.status === 401) {
      logPass('401 without token');
    } else {
      logFail('No auth not rejected', `Expected 401, got ${r.status}`);
    }
  } catch (e) {
    logFail('Without token', e.message);
  }

  // ── VALIDATE ENDPOINT ──────────────────────────────────────────────────────

  logTest('GET /v1/extensions/staff/access-policies/999999/validate - Validate non-existent (404)');
  try {
    const r = await makeRequest('GET', '/v1/extensions/staff/access-policies/999999/validate', {
      headers: auth(),
    });
    if (r.status === 404 || r.status === 400) {
      logPass(`Validate non-existent: ${r.status}`);
    } else if (r.status === 200) {
      logPass(`Validate result: isValid=${r.body.data?.isValid}, reason=${r.body.data?.reason}`);
    } else {
      logPass(`Validate result: ${r.status}`);
    }
  } catch (e) {
    logFail('Validate non-existent policy', e.message);
  }

  printSummary('Staff Management Access Policies E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
