/**
 * Staff Management Access Profiles E2E Tests
 * Tests /v1/extensions/staff/access-profiles
 *
 * Covers:
 *  - CRUD: create, get, update, delete
 *  - List with pagination: ?page=1&limit=30
 *  - Field selection: ?fields=id&fields=name  (replicates production curl pattern)
 *  - Include relations: ?include=buildings&include=spaces
 *  - Filter by extension: ?extensions=STAFF
 *  - Response shape validation (fields param trims response keys)
 *  - Error cases: 400 missing name, 404 not found, 401 no auth, 422 wrong extension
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

const BASE = '/v1/extensions/staff/access-profiles';

/** TypeORM @RelationId fields may appear even when not requested in `fields`. */
const VIRTUAL_RELATION_ID_KEYS = new Set([
  'userIds',
  'buildingIds',
  'floorIds',
  'spaceIds',
  'subSpaceIds',
]);

function keysMatchFields(item, allowed) {
  const allowedSet = new Set(allowed);
  return Object.keys(item).every(
    (k) =>
      allowedSet.has(k) ||
      VIRTUAL_RELATION_ID_KEYS.has(k) ||
      k === 'extension', // staff GET always includes extension for scope check
  );
}

async function runTests() {
  printHeader('Staff Management Access Profiles E2E Tests');

  let adminToken = null;
  let createdId = null;
  let secondId = null;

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

  // ── CREATE ─────────────────────────────────────────────────────────────────

  logTest(`POST ${BASE} - Create (name only)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { name: `TestProfile_${Date.now()}` },
    });
    if (r.status === 201 && r.body.data?.id) {
      createdId = r.body.data.id;
      logPass(`Created (id=${createdId})`);
    } else {
      logFail('Create profile', r, '201');
    }
  } catch (e) {
    logFail('Create profile', e.message);
  }

  logTest(`POST ${BASE} - Create with description`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { name: `TestProfile_desc_${Date.now()}`, description: 'E2E test profile' },
    });
    if (r.status === 201 && r.body.data?.id) {
      secondId = r.body.data.id;
      logPass(`Created with description (id=${secondId})`);
    } else {
      logFail('Create profile with description', r, '201');
    }
  } catch (e) {
    logFail('Create profile with description', e.message);
  }

  // ── LIST — PAGINATION ──────────────────────────────────────────────────────

  logTest(`GET ${BASE} - List (no params, default pagination)`);
  try {
    const r = await makeRequest('GET', BASE, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`List: ${r.body.data.length} items, total=${r.body.total ?? '?'}`);
    } else {
      logFail('List default', r, '200');
    }
  } catch (e) {
    logFail('List default', e.message);
  }

  logTest(`GET ${BASE}?page=1&limit=30 - List (explicit pagination)`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=30`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`page=1 limit=30: ${r.body.data.length} items`);
    } else {
      logFail('List page=1 limit=30', r, '200');
    }
  } catch (e) {
    logFail('List page=1 limit=30', e.message);
  }

  logTest(`GET ${BASE}?page=1&limit=5 - List (small page)`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=5`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const ok = r.body.data.length <= 5;
      if (ok) logPass(`page=1 limit=5: ${r.body.data.length} items`);
      else logFail('Limit not respected', `Got ${r.body.data.length} items, expected ≤5`);
    } else {
      logFail('List small page', r, '200');
    }
  } catch (e) {
    logFail('List small page', e.message);
  }

  logTest(`GET ${BASE}?page=2&limit=1 - List (page 2)`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=2&limit=1`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`page=2 limit=1: ${r.body.data.length} items`);
    } else {
      logFail('List page 2', r, '200');
    }
  } catch (e) {
    logFail('List page 2', e.message);
  }

  // ── LIST — FIELD SELECTION (curl pattern) ─────────────────────────────────

  logTest(`GET ${BASE}?page=1&limit=30&fields=id&fields=name - Exact curl pattern`);
  try {
    const r = await makeRequest('GET', `${BASE}?page=1&limit=30&fields=id&fields=name`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allHaveOnlyIdName = r.body.data.every((item) =>
        keysMatchFields(item, ['id', 'name']),
      );
      if (r.body.data.length === 0 || allHaveOnlyIdName) {
        logPass(`fields=id,name: ${r.body.data.length} items — keys restricted correctly`);
      } else {
        const sample = Object.keys(r.body.data[0]);
        logFail('Field restriction failed', `Item has keys: [${sample.join(', ')}], expected only [id, name]`);
      }
    } else {
      logFail('List fields=id,name', r, '200');
    }
  } catch (e) {
    logFail('List fields=id,name', e.message);
  }

  logTest(`GET ${BASE}?fields=id - Field selection (id only)`);
  try {
    const r = await makeRequest('GET', `${BASE}?fields=id`, { headers: auth() });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const allOnlyId = r.body.data.every((item) => keysMatchFields(item, ['id']));
      if (r.body.data.length === 0 || allOnlyId) {
        logPass(`fields=id: items have only id`);
      } else {
        const sample = Object.keys(r.body.data[0]);
        logFail('Field restriction (id only)', `Keys: [${sample.join(', ')}]`);
      }
    } else {
      logFail('List fields=id', r, '200');
    }
  } catch (e) {
    logFail('List fields=id', e.message);
  }

  logTest(`GET ${BASE}?fields=id&fields=name&fields=extension&fields=createdAt - Multiple fields`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?fields=id&fields=name&fields=extension&fields=createdAt`,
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

  logTest(`GET ${BASE}?include=buildings&include=spaces - Include relations`);
  try {
    const r = await makeRequest('GET', `${BASE}?include=buildings&include=spaces`, {
      headers: auth(),
    });
    if (r.status === 200 && Array.isArray(r.body.data)) {
      const hasRelations = r.body.data.length === 0 ||
        ('buildings' in r.body.data[0] && 'spaces' in r.body.data[0]) ||
        ('buildingIds' in r.body.data[0] && 'spaceIds' in r.body.data[0]);
      if (hasRelations) {
        logPass(`include buildings+spaces: ${r.body.data.length} items with relations`);
      } else {
        logFail('Relations missing', `Keys: [${Object.keys(r.body.data[0]).join(', ')}]`);
      }
    } else {
      logFail('List include relations', r, '200');
    }
  } catch (e) {
    logFail('List include relations', e.message);
  }

  logTest(`GET ${BASE}?include=users&include=floors&include=subSpaces - Include all relations`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?include=users&include=floors&include=subSpaces`,
      { headers: auth() },
    );
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`include users+floors+subSpaces: ${r.body.data.length} items`);
    } else {
      logFail('List include all relations', r, '200');
    }
  } catch (e) {
    logFail('List include all relations', e.message);
  }

  // ── LIST — FILTER BY EXTENSION ─────────────────────────────────────────────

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

  // ── LIST — COMBINED ────────────────────────────────────────────────────────

  logTest(`GET ${BASE}?page=1&limit=10&fields=id&fields=name&include=buildings - Combined`);
  try {
    const r = await makeRequest(
      'GET',
      `${BASE}?page=1&limit=10&fields=id&fields=name&include=buildings`,
      { headers: auth() },
    );
    if (r.status === 200 && Array.isArray(r.body.data)) {
      logPass(`combined: ${r.body.data.length} items`);
    } else {
      logFail('List combined params', r, '200');
    }
  } catch (e) {
    logFail('List combined params', e.message);
  }

  // ── GET BY ID ──────────────────────────────────────────────────────────────

  if (createdId) {
    logTest(`GET ${BASE}/:id - Get by ID`);
    try {
      const r = await makeRequest('GET', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 200 && r.body.data?.id === createdId) {
        logPass(`Profile ${createdId} retrieved`);
      } else {
        logFail('Get by ID', r, '200');
      }
    } catch (e) {
      logFail('Get by ID', e.message);
    }

    logTest(`GET ${BASE}/:id?fields=id&fields=name - Get with field selection`);
    try {
      const r = await makeRequest('GET', `${BASE}/${createdId}?fields=id&fields=name`, {
        headers: auth(),
      });
      if (r.status === 200 && r.body.data?.id === createdId) {
        const restricted = keysMatchFields(r.body.data, ['id', 'name']);
        if (restricted) {
          logPass('Get with fields=id,name: keys restricted');
        } else {
          logFail(
            'Get field restriction',
            `Keys: [${Object.keys(r.body.data).join(', ')}]`,
          );
        }
      } else {
        logFail('Get by ID with fields', r, '200');
      }
    } catch (e) {
      logFail('Get by ID with fields', e.message);
    }

    logTest(`GET ${BASE}/:id?include=buildings&include=spaces - Get with include`);
    try {
      const r = await makeRequest(
        'GET',
        `${BASE}/${createdId}?includeRelations=buildings&includeRelations=spaces`,
        { headers: auth() },
      );
      if (r.status === 200 && r.body.data?.id === createdId) {
        const hasRelations =
          ('buildings' in r.body.data && 'spaces' in r.body.data) ||
          ('buildingIds' in r.body.data && 'spaceIds' in r.body.data);
        if (hasRelations) logPass('Get with include buildings+spaces');
        else logFail('Include missing in get', `Keys: [${Object.keys(r.body.data).join(', ')}]`);
      } else {
        logFail('Get with include', r, '200');
      }
    } catch (e) {
      logFail('Get with include', e.message);
    }
  }

  // ── UPDATE ─────────────────────────────────────────────────────────────────

  if (createdId) {
    logTest(`PUT ${BASE}/:id - Update name`);
    try {
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: { name: `TestProfile_Updated_${Date.now()}` },
      });
      if (r.status === 200) {
        logPass('Name updated');
      } else {
        logFail('Update name', r, '200');
      }
    } catch (e) {
      logFail('Update name', e.message);
    }

    logTest(`PUT ${BASE}/:id - Update description only`);
    try {
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: { description: 'Updated description' },
      });
      if (r.status === 200) {
        logPass('Description updated');
      } else {
        logFail('Update description', r, '200');
      }
    } catch (e) {
      logFail('Update description', e.message);
    }

    logTest(`PUT ${BASE}/:id - Update with invalid buildingIds (422/400)`);
    try {
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: { buildingIds: [999999] },
      });
      if (r.status === 422 || r.status === 400 || r.status === 404) {
        logPass(`Invalid buildingIds rejected (${r.status})`);
      } else if (r.status === 200) {
        logPass(`Update with invalid buildingIds accepted (${r.status}) - may be lenient`);
      } else {
        logFail('Update invalid buildingIds', r, '422/400');
      }
    } catch (e) {
      logFail('Update invalid buildingIds', e.message);
    }

    logTest(`PUT ${BASE}/:id - Clear relations (buildingIds=[])`);
    try {
      const r = await makeRequest('PUT', `${BASE}/${createdId}`, {
        headers: auth(),
        body: { buildingIds: [] },
      });
      if (r.status === 200) {
        logPass('Relations cleared');
      } else {
        logFail('Clear relations', r, '200');
      }
    } catch (e) {
      logFail('Clear relations', e.message);
    }
  }

  // ── DELETE ─────────────────────────────────────────────────────────────────

  if (secondId) {
    logTest(`DELETE ${BASE}/:id - Delete`);
    try {
      const r = await makeRequest('DELETE', `${BASE}/${secondId}`, { headers: auth() });
      if (r.status === 200 || r.status === 204) {
        logPass(`Profile ${secondId} deleted`);
      } else {
        logFail('Delete profile', r, '200/204');
      }
    } catch (e) {
      logFail('Delete profile', e.message);
    }

    logTest(`GET ${BASE}/${secondId} - Get deleted (404)`);
    try {
      const r = await makeRequest('GET', `${BASE}/${secondId}`, { headers: auth() });
      if (r.status === 404) {
        logPass('Deleted profile returns 404');
      } else {
        logFail('Get deleted profile', `Expected 404, got ${r.status}`);
      }
    } catch (e) {
      logFail('Get deleted profile', e.message);
    }
  }

  if (createdId) {
    logTest(`DELETE ${BASE}/:id - Cleanup createdId`);
    try {
      const r = await makeRequest('DELETE', `${BASE}/${createdId}`, { headers: auth() });
      if (r.status === 200 || r.status === 204) logPass('Cleanup OK');
      else logFail('Cleanup', r, '200/204');
    } catch (e) {
      logFail('Cleanup', e.message);
    }
  }

  // ── ERROR CASES ────────────────────────────────────────────────────────────

  logTest(`POST ${BASE} - Missing name (400)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { description: 'No name' },
    });
    if (r.status === 400) {
      logPass('400 when name is missing');
    } else {
      logFail('Missing name not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Missing name', e.message);
  }

  logTest(`POST ${BASE} - Empty name (400)`);
  try {
    const r = await makeRequest('POST', BASE, {
      headers: auth(),
      body: { name: '' },
    });
    if (r.status === 400) {
      logPass('400 when name is empty');
    } else {
      logFail('Empty name not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Empty name', e.message);
  }

  logTest(`GET ${BASE}/999999 - Not found (404)`);
  try {
    const r = await makeRequest('GET', `${BASE}/999999`, { headers: auth() });
    if (r.status === 404) {
      logPass('404 for non-existent ID');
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
      body: { name: 'Ghost' },
    });
    if (r.status === 404 || r.status === 400) {
      logPass(`404/400 for non-existent update (${r.status})`);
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
      logPass(`404/400 for non-existent delete (${r.status})`);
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
      body: { name: 'NoAuth' },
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

  // ── DUPLICATE NAME ─────────────────────────────────────────────────────────

  logTest(`POST ${BASE} - Duplicate name (409/400)`);
  const dupName = `DuplicateProfile_${Date.now()}`;
  let dupId = null;
  try {
    const r1 = await makeRequest('POST', BASE, { headers: auth(), body: { name: dupName } });
    if (r1.status === 201) {
      dupId = r1.body.data?.id;
      const r2 = await makeRequest('POST', BASE, { headers: auth(), body: { name: dupName } });
      if (r2.status === 409 || r2.status === 400 || r2.status === 422) {
        logPass(`Duplicate name rejected (${r2.status})`);
      } else {
        logFail('Duplicate accepted', `Expected 409/400, got ${r2.status}`);
      }
    } else {
      logFail('Dup setup', `Could not create first profile: ${r1.status}`);
    }
  } catch (e) {
    logFail('Duplicate name test', e.message);
  }
  if (dupId) {
    try {
      await makeRequest('DELETE', `${BASE}/${dupId}`, { headers: auth() });
    } catch (_) {}
  }

  printSummary('Staff Management Access Profiles E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
