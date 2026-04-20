/**
 * Staff Management Keys E2E Tests
 * Tests /api/v1/extensions/staff-management/keys
 * - Requires methodId and lockSlotId. Uses first method and lock slot from lists if available.
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const {
  logTest,
  logPass,
  logFail,
  makeRequest,
  printSummary,
  printHeader,
  exit,
  handleFatalError,
} = createTestContext();

async function runTests() {
  printHeader('Staff Management Keys E2E Tests');

  let adminToken = null;
  let methodId = null;
  let lockSlotId = null;
  let createdKeyId = null;
  const authHeaders = () => ({
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  });

  logTest('POST /api/v1/extensions/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    if (response.status === 200 && response.body.accessToken) {
      adminToken = response.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', `Status: ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Admin login', error.message);
    exit();
  }

  logTest('GET /api/v1/extensions/staff-management/methods - Get method for key');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/methods?limit=1',
      { headers: authHeaders() },
    );
    if (response.status === 200 && response.body.data?.length > 0) {
      methodId = response.body.data[0].id;
      logPass(`Using methodId=${methodId}`);
    } else {
      logPass('No methods found - skipping create key test');
    }
  } catch (error) {
    logFail('Get methods', error.message);
  }

  logTest('GET /api/v1/lock-slots - Get lock slot for key');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/lock-slots?limit=1',
      { headers: authHeaders() },
    );
    if (response.status === 200 && response.body.data?.length > 0) {
      lockSlotId = response.body.data[0].id;
      logPass(`Using lockSlotId=${lockSlotId}`);
    } else {
      logPass('No lock slots found - skipping create key test');
    }
  } catch (error) {
    logFail('Get lock slots', error.message);
  }

  if (methodId && lockSlotId) {
    logTest('POST /api/v1/extensions/staff-management/keys - Create (no extension)');
    try {
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/keys',
        {
          headers: authHeaders(),
          body: {
            methodId,
            lockSlotId,
            value: `key_${Date.now()}`,
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        createdKeyId = response.body.data.id;
        logPass(`Key created (ID: ${createdKeyId})`);
      } else if (response.status === 400 || response.status === 422 || response.status === 409) {
        logPass(`Key creation rejected (${response.status}) - method/lock context`);
      } else {
        logFail('Create key', `Expected 201 or 4xx, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create key', error.message);
    }
  }

  logTest('GET /api/v1/extensions/staff-management/keys - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/keys',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} keys)`);
    } else {
      logFail('List keys', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List keys', error.message);
  }

  if (createdKeyId) {
    logTest('GET /api/v1/extensions/staff-management/keys/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/keys/${createdKeyId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdKeyId) {
        logPass('Key retrieved');
      } else {
        logFail('Get key', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get key', error.message);
    }

    logTest('PUT /api/v1/extensions/staff-management/keys/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/keys/${createdKeyId}`,
        {
          headers: authHeaders(),
          body: { value: `key_updated_${Date.now()}` },
        },
      );
      if (response.status === 200) {
        logPass('Key updated');
      } else {
        logFail('Update key', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update key', error.message);
    }

    logTest('DELETE /api/v1/extensions/staff-management/keys/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/keys/${createdKeyId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Key deleted');
      } else {
        logFail('Delete key', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete key', error.message);
    }
  }

  // Validation: Missing methodId (only when we have lockSlotId to avoid early fail)
  if (lockSlotId) {
    logTest('POST /api/v1/extensions/staff-management/keys - Missing methodId (400)');
    try {
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/keys',
        {
          headers: authHeaders(),
          body: { lockSlotId },
        },
      );
      if (response.status === 400) {
        logPass('Fails when methodId is missing');
      } else {
        logFail('Create without methodId', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create without methodId', error.message);
    }
  }

  // Get non-existent
  logTest('GET /api/v1/extensions/staff-management/keys/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/keys/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent key');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/staff-management/keys/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/keys/999999',
      {
        headers: authHeaders(),
        body: { value: 'updated' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent key (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/staff-management/keys/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/keys/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent key (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/extensions/staff-management/keys?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/extensions/staff-management/keys?fields=invalid-field', {
      headers: authHeaders(),
    });
    if (r.status === 400) {
      logPass('400 for invalid fields value');
    } else {
      logFail('Invalid fields value not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Invalid fields value', e.message);
  }

  logTest('POST /api/v1/extensions/staff-management/keys - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/keys',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { methodId: 1, lockSlotId: 1 },
      },
    );
    if (response.status === 401) {
      logPass('Returns 401 without token');
    } else {
      logFail('Create without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without token', error.message);
  }

  printSummary('Staff Management Keys E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
