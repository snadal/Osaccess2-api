/**
 * Hotel Methods E2E Tests
 * Tests /v1/extensions/hotel/access-credentials
 * - Requires permissionId. Uses first permission from list if available.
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
  printHeader('Hotel Methods E2E Tests');

  let adminToken = null;
  let permissionId = null;
  let createdMethodId = null;
  const authHeaders = () => ({
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  });

  logTest('POST /v1/extensions/iam/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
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

  logTest('GET /v1/extensions/hotel/access-policies - Get permission for method');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/hotel/access-policies?limit=1',
      { headers: authHeaders() },
    );
    if (response.status === 200 && response.body.data?.length > 0) {
      permissionId = response.body.data[0].id;
      logPass(`Using permissionId=${permissionId}`);
    } else {
      logPass('No permissions found - skipping create method test');
    }
  } catch (error) {
    logFail('Get permissions', error.message);
  }

  if (permissionId) {
    logTest('POST /v1/extensions/hotel/access-credentials - Create (no extension)');
    try {
      const response = await makeRequest(
        'POST',
        '/v1/extensions/hotel/access-credentials',
        {
          headers: authHeaders(),
          body: {
            permissionId,
            type: 'PIN_CODE_ONLINE',
            value: '1234',
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        createdMethodId = response.body.data.id;
        logPass(`Method created (ID: ${createdMethodId})`);
      } else if (response.status === 400 || response.status === 422 || response.status === 409) {
        logPass(`Method creation rejected (${response.status}) - permission/lock context`);
      } else {
        logFail('Create method', `Expected 201 or 4xx, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create method', error.message);
    }

    logTest('POST /v1/extensions/hotel/access-credentials - Create PIN_CODE_OFFLINE');
    try {
      const response = await makeRequest(
        'POST',
        '/v1/extensions/hotel/access-credentials',
        {
          headers: authHeaders(),
          body: {
            permissionId,
            type: 'PIN_CODE_OFFLINE',
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        logPass(`PIN_CODE_OFFLINE created (ID: ${response.body.data.id})`);
      } else if (response.status === 400 || response.status === 422 || response.status === 409) {
        logPass(`PIN_CODE_OFFLINE rejected (${response.status}) - permission/lock context`);
      } else {
        logFail('Create PIN_CODE_OFFLINE', `Expected 201 or 4xx, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create PIN_CODE_OFFLINE', error.message);
    }
  }

  logTest('GET /v1/extensions/hotel/access-credentials - List');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/hotel/access-credentials',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} methods)`);
    } else {
      logFail('List methods', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List methods', error.message);
  }

  if (createdMethodId) {
    logTest('GET /v1/extensions/hotel/access-credentials/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/v1/extensions/hotel/access-credentials/${createdMethodId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdMethodId) {
        logPass('Method retrieved');
      } else {
        logFail('Get method', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get method', error.message);
    }

    logTest('PUT /v1/extensions/hotel/access-credentials/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/hotel/access-credentials/${createdMethodId}`,
        {
          headers: authHeaders(),
          body: { value: '5678' },
        },
      );
      if (response.status === 200) {
        logPass('Method updated');
      } else {
        logFail('Update method', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update method', error.message);
    }

    logTest('DELETE /v1/extensions/hotel/access-credentials/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/v1/extensions/hotel/access-credentials/${createdMethodId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Method deleted');
      } else {
        logFail('Delete method', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete method', error.message);
    }
  }

  // Validation: Missing permissionId
  logTest('POST /v1/extensions/hotel/access-credentials - Missing permissionId (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/hotel/access-credentials',
      {
        headers: authHeaders(),
        body: { type: 'PIN_CODE_ONLINE', value: '1234' },
      },
    );
    if (response.status === 400) {
      logPass('Fails when permissionId is missing');
    } else {
      logFail('Create without permissionId', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without permissionId', error.message);
  }

  // Validation: Missing type
  logTest('POST /v1/extensions/hotel/access-credentials - Missing type (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/hotel/access-credentials',
      {
        headers: authHeaders(),
        body: { permissionId: 1, value: '1234' },
      },
    );
    if (response.status === 400) {
      logPass('Fails when type is missing');
    } else {
      logFail('Create without type', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without type', error.message);
  }

  // Get non-existent
  logTest('GET /v1/extensions/hotel/access-credentials/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/v1/extensions/hotel/access-credentials/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent method');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /v1/extensions/hotel/access-credentials/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/v1/extensions/hotel/access-credentials/999999',
      {
        headers: authHeaders(),
        body: { value: '5678' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent method (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /v1/extensions/hotel/access-credentials/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/v1/extensions/hotel/access-credentials/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent method (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /v1/extensions/hotel/access-credentials?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/v1/extensions/hotel/access-credentials?fields=invalid-field', {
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

  logTest('POST /v1/extensions/hotel/access-credentials - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/v1/extensions/hotel/access-credentials',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { permissionId: 1, type: 'PIN_CODE_ONLINE' },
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

  printSummary('Hotel Methods E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
