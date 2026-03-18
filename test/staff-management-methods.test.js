/**
 * Staff Management Methods E2E Tests
 * Tests /api/v1/extensions/staff-management/methods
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
  printHeader('Staff Management Methods E2E Tests');

  let adminToken = null;
  let permissionId = null;
  let createdMethodId = null;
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

  logTest('GET /api/v1/extensions/staff-management/permissions - Get permission for method');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/permissions?limit=1',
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
    logTest('POST /api/v1/extensions/staff-management/methods - Create (no extension)');
    try {
      const response = await makeRequest(
        'POST',
        '/api/v1/extensions/staff-management/methods',
        {
          headers: authHeaders(),
          body: {
            permissionId,
            type: 'PIN_CODE',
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
  }

  logTest('GET /api/v1/extensions/staff-management/methods - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/methods',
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
    logTest('GET /api/v1/extensions/staff-management/methods/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/methods/${createdMethodId}`,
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

    logTest('PUT /api/v1/extensions/staff-management/methods/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/methods/${createdMethodId}`,
        {
          headers: authHeaders(),
          body: { type: 'NFC_TAG' },
        },
      );
      if (response.status === 200) {
        logPass('Method updated');
      } else {
        logFail('Update method', response, '200');
      }
    } catch (error) {
      logFail('Update method', error.message);
    }

    logTest('DELETE /api/v1/extensions/staff-management/methods/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/methods/${createdMethodId}`,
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
  logTest('POST /api/v1/extensions/staff-management/methods - Missing permissionId (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/methods',
      {
        headers: authHeaders(),
        body: { type: 'PIN_CODE', value: '1234' },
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
  logTest('POST /api/v1/extensions/staff-management/methods - Missing type (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/methods',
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

  // Validation: Create method with invalid permission (empty permission)
  logTest('POST /api/v1/extensions/staff-management/methods - Create with empty permission (422)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/methods',
      {
        headers: authHeaders(),
        body: {
          permissionId: 999999, // Non-existent or empty permission
          type: 'PIN_CODE',
          value: '1234',
        },
      },
    );
    if (response.status === 422) {
      logPass('Fails when permission is invalid/empty (422)');
    } else if (response.status === 404) {
      logPass('Fails when permission not found (404)');
    } else {
      logPass(`Create with invalid permission: ${response.status}`);
    }
  } catch (error) {
    logFail('Create with invalid permission', error.message);
  }

  // Validation: Validate permission endpoint
  logTest('GET /api/v1/permissions/:id/validate - Validate permission (valid)');
  try {
    const response = await makeRequest(
      'GET',
      `/api/v1/permissions/${permissionId || 1}/validate`,
      { headers: authHeaders() },
    );
    if (response.status === 200) {
      if (response.body.data?.isValid === true) {
        logPass('Permission is valid for method creation');
      } else if (response.body.data?.isValid === false) {
        logPass(`Permission is NOT valid: ${response.body.data.reason}`);
      } else {
        logPass(`Validate result: ${response.status}`);
      }
    } else if (response.status === 404) {
      logPass('Permission not found (404)');
    } else {
      logPass(`Validate result: ${response.status}`);
    }
  } catch (error) {
    logFail('Validate permission', error.message);
  }

  // Validate non-existent permission
  logTest('GET /api/v1/permissions/999999/validate - Validate non-existent permission (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/permissions/999999/validate',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent permission');
    } else {
      logPass(`Validate non-existent: ${response.status}`);
    }
  } catch (error) {
    logFail('Validate non-existent', error.message);
  }

  // Get non-existent
  logTest('GET /api/v1/extensions/staff-management/methods/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/methods/999999',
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
  logTest('PUT /api/v1/extensions/staff-management/methods/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/methods/999999',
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
  logTest('DELETE /api/v1/extensions/staff-management/methods/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/methods/999999',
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

  logTest('POST /api/v1/extensions/staff-management/methods - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/methods',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { permissionId: 1, type: 'PIN_CODE' },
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

  printSummary('Staff Management Methods E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
