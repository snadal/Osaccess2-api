/**
 * Hotel Management Permissions E2E Tests
 * Tests /api/v1/extensions/hotel-management/permissions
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

async function runTests() {
  printHeader('Hotel Management Permissions E2E Tests');

  let adminToken = null;
  let ownerUserId = null;
  let createdPermissionId = null;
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

  logTest('GET /api/v1/users - Get owner user ID');
  try {
    const response = await makeRequest('GET', '/api/v1/users?limit=1', {
      headers: authHeaders(),
    });
    if (response.status === 200 && response.body.data?.length > 0) {
      ownerUserId = response.body.data[0].id;
      logPass(`Using ownerId=${ownerUserId}`);
    } else {
      logFail('Get users', 'No users found');
    }
  } catch (error) {
    logFail('Get users', error.message);
  }

  if (ownerUserId) {
    logTest('POST /api/v1/extensions/hotel-management/permissions - Create (no extension)');
    try {
      const now = Date.now();
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/hotel-management/permissions',
        {
          headers: authHeaders(),
          body: {
            ownerId: ownerUserId,
            validFrom: now,
            validTo: now + 24 * 60 * 60 * 1000,
          },
        },
      );
      if (response.status === 201 && response.body.data?.id) {
        createdPermissionId = response.body.data.id;
        logPass(`Permission created (ID: ${createdPermissionId})`);
      } else if (response.status === 400 || response.status === 422) {
        logPass(`Permission creation rejected (${response.status}) - validation/context`);
      } else {
        logFail('Create permission', `Expected 201, 400 or 422, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create permission', error.message);
    }
  }

  logTest('GET /api/v1/extensions/hotel-management/permissions - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/hotel-management/permissions',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} permissions)`);
    } else {
      logFail('List permissions', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List permissions', error.message);
  }

  if (createdPermissionId) {
    logTest('GET /api/v1/extensions/hotel-management/permissions/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/hotel-management/permissions/${createdPermissionId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdPermissionId) {
        logPass('Permission retrieved');
      } else {
        logFail('Get permission', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get permission', error.message);
    }

    logTest('PUT /api/v1/extensions/hotel-management/permissions/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/hotel-management/permissions/${createdPermissionId}`,
        {
          headers: authHeaders(),
          body: { validTo: Date.now() + 48 * 60 * 60 * 1000 },
        },
      );
      if (response.status === 200) {
        logPass('Permission updated');
      } else {
        logFail('Update permission', response, '200');
      }
    } catch (error) {
      logFail('Update permission', error.message);
    }

    logTest('DELETE /api/v1/extensions/hotel-management/permissions/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/hotel-management/permissions/${createdPermissionId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Permission deleted');
      } else {
        logFail('Delete permission', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete permission', error.message);
    }
  }

  // Validation: Missing ownerId
  logTest('POST /api/v1/extensions/hotel-management/permissions - Missing ownerId (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/hotel-management/permissions',
      {
        headers: authHeaders(),
        body: { validFrom: Date.now(), validTo: Date.now() + 86400000 },
      },
    );
    if (response.status === 400) {
      logPass('Fails when ownerId is missing');
    } else {
      logFail('Create without ownerId', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without ownerId', error.message);
  }

  // Get non-existent
  logTest('GET /api/v1/extensions/hotel-management/permissions/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/hotel-management/permissions/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent permission');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/hotel-management/permissions/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/hotel-management/permissions/999999',
      {
        headers: authHeaders(),
        body: { validTo: Date.now() + 86400000 },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent permission (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/hotel-management/permissions/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/hotel-management/permissions/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent permission (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/extensions/hotel-management/permissions?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/extensions/hotel-management/permissions?fields=invalid-field', {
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

  logTest('POST /api/v1/extensions/hotel-management/permissions - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/hotel-management/permissions',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { ownerId: 1 },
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

  printSummary('Hotel Management Permissions E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
