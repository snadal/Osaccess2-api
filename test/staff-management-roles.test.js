/**
 * Staff Management Roles E2E Tests
 * Tests /api/v1/extensions/staff-management/roles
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
  printHeader('Staff Management Roles E2E Tests');

  let adminToken = null;
  let createdRoleId = null;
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

  logTest('POST /api/v1/extensions/staff-management/roles - Create (no extension)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/roles',
      {
        headers: authHeaders(),
        body: { name: `StaffRole_${Date.now()}` },
      },
    );
    if (response.status === 201 && response.body.data?.id) {
      createdRoleId = response.body.data.id;
      logPass(`Role created (ID: ${createdRoleId})`);
    } else {
      logFail('Create role', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create role', error.message);
  }

  logTest('GET /api/v1/extensions/staff-management/roles - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/roles',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} roles)`);
    } else {
      logFail('List roles', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List roles', error.message);
  }

  if (createdRoleId) {
    logTest('GET /api/v1/extensions/staff-management/roles/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/roles/${createdRoleId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdRoleId) {
        logPass('Role retrieved');
      } else {
        logFail('Get role', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get role', error.message);
    }

    logTest('PUT /api/v1/extensions/staff-management/roles/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/roles/${createdRoleId}`,
        {
          headers: authHeaders(),
          body: { name: `StaffRole_Updated_${Date.now()}` },
        },
      );
      if (response.status === 200) {
        logPass('Role updated');
      } else {
        logFail('Update role', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update role', error.message);
    }

    logTest('DELETE /api/v1/extensions/staff-management/roles/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/roles/${createdRoleId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Role deleted');
      } else {
        logFail('Delete role', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete role', error.message);
    }
  }

  // Validation: Missing name
  logTest('POST /api/v1/extensions/staff-management/roles - Missing name (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/roles',
      {
        headers: authHeaders(),
        body: {},
      },
    );
    if (response.status === 400) {
      logPass('Fails when name is missing');
    } else {
      logFail('Create without name', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without name', error.message);
  }

  // Get non-existent
  logTest('GET /api/v1/extensions/staff-management/roles/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/roles/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent role');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/staff-management/roles/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/roles/999999',
      {
        headers: authHeaders(),
        body: { name: 'NotFound' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent role (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/staff-management/roles/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/roles/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent role (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/extensions/staff-management/roles?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/extensions/staff-management/roles?fields=invalid-field', {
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

  logTest('POST /api/v1/extensions/staff-management/roles - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/roles',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { name: 'Unauth' },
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

  printSummary('Staff Management Roles E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
