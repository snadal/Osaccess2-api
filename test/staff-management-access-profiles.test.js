/**
 * Staff Management Profiles E2E Tests
 * Tests /api/v1/extensions/staff-management/profiles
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
  printHeader('Staff Management Profiles E2E Tests');

  let adminToken = null;
  let createdProfileId = null;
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

  logTest('POST /api/v1/extensions/staff-management/profiles - Create (no extension)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/profiles',
      {
        headers: authHeaders(),
        body: { name: `StaffProfile_${Date.now()}`, description: 'Test profile' },
      },
    );
    if (response.status === 201 && response.body.data?.id) {
      createdProfileId = response.body.data.id;
      logPass(`Profile created (ID: ${createdProfileId})`);
    } else {
      logFail('Create profile', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create profile', error.message);
  }

  logTest('GET /api/v1/extensions/staff-management/profiles - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/profiles',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} profiles)`);
    } else {
      logFail('List profiles', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List profiles', error.message);
  }

  if (createdProfileId) {
    logTest('GET /api/v1/extensions/staff-management/profiles/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/profiles/${createdProfileId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdProfileId) {
        logPass('Profile retrieved');
      } else {
        logFail('Get profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get profile', error.message);
    }

    logTest('PUT /api/v1/extensions/staff-management/profiles/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/profiles/${createdProfileId}`,
        {
          headers: authHeaders(),
          body: { name: `StaffProfile_Updated_${Date.now()}` },
        },
      );
      if (response.status === 200) {
        logPass('Profile updated');
      } else {
        logFail('Update profile', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update profile', error.message);
    }

    logTest('DELETE /api/v1/extensions/staff-management/profiles/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/profiles/${createdProfileId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Profile deleted');
      } else {
        logFail('Delete profile', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete profile', error.message);
    }
  }

  // Validation: Missing name
  logTest('POST /api/v1/extensions/staff-management/profiles - Missing name (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/profiles',
      {
        headers: authHeaders(),
        body: { description: 'No name' },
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
  logTest('GET /api/v1/extensions/staff-management/profiles/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/profiles/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent profile');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/staff-management/profiles/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/profiles/999999',
      {
        headers: authHeaders(),
        body: { name: 'NotFound' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent profile (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/staff-management/profiles/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/profiles/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent profile (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  logTest('POST /api/v1/extensions/staff-management/profiles - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/profiles',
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

  printSummary('Staff Management Profiles E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
