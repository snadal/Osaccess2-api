/**
 * Staff Management Schedulers E2E Tests
 * Tests /api/v1/extensions/staff-management/schedulers (no extension in body)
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

const minimalSchedulerPayload = (name) => ({
  name,
  isEnabled: true,
  timeRanges: [{ startTime: '09:00', endTime: '18:00' }],
  restriction: {
    type: 'none',
    weekDays: [],
    month: null,
    monthDays: [],
  },
});

async function runTests() {
  printHeader('Staff Management Schedulers E2E Tests');

  let adminToken = null;
  let createdSchedulerId = null;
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

  logTest('POST /api/v1/extensions/staff-management/schedulers - Create (no extension)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/schedulers',
      {
        headers: authHeaders(),
        body: minimalSchedulerPayload(`StaffScheduler_${Date.now()}`),
      },
    );
    if (response.status === 201 && response.body.data?.id) {
      createdSchedulerId = response.body.data.id;
      logPass(`Scheduler created (ID: ${createdSchedulerId})`);
    } else {
      logFail('Create scheduler', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create scheduler', error.message);
  }

  logTest('GET /api/v1/extensions/staff-management/schedulers - List');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/schedulers',
      { headers: authHeaders() },
    );
    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(`List retrieved (${response.body.data.length} schedulers)`);
    } else {
      logFail('List schedulers', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('List schedulers', error.message);
  }

  if (createdSchedulerId) {
    logTest('GET /api/v1/extensions/staff-management/schedulers/:id - Get');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/extensions/staff-management/schedulers/${createdSchedulerId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 && response.body.data?.id === createdSchedulerId) {
        logPass('Scheduler retrieved');
      } else {
        logFail('Get scheduler', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get scheduler', error.message);
    }

    logTest('PUT /api/v1/extensions/staff-management/schedulers/:id - Update');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/extensions/staff-management/schedulers/${createdSchedulerId}`,
        {
          headers: authHeaders(),
          body: { name: `StaffScheduler_Updated_${Date.now()}` },
        },
      );
      if (response.status === 200) {
        logPass('Scheduler updated');
      } else {
        logFail('Update scheduler', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update scheduler', error.message);
    }

    logTest('DELETE /api/v1/extensions/staff-management/schedulers/:id - Delete');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/extensions/staff-management/schedulers/${createdSchedulerId}`,
        { headers: authHeaders() },
      );
      if (response.status === 200 || response.status === 204) {
        logPass('Scheduler deleted');
      } else {
        logFail('Delete scheduler', `Expected 200/204, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete scheduler', error.message);
    }
  }

  // Validation: Missing name
  logTest('POST /api/v1/extensions/staff-management/schedulers - Missing name (400)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/schedulers',
      {
        headers: authHeaders(),
        body: {
          isEnabled: true,
          timeRanges: [{ startTime: '09:00', endTime: '18:00' }],
          restriction: { type: 'none', weekDays: [], month: null, monthDays: [] },
        },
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
  logTest('GET /api/v1/extensions/staff-management/schedulers/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/extensions/staff-management/schedulers/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404) {
      logPass('Returns 404 for non-existent scheduler');
    } else {
      logFail('Get non-existent', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Get non-existent', error.message);
  }

  // Update non-existent
  logTest('PUT /api/v1/extensions/staff-management/schedulers/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'PUT',
      '/api/v1/extensions/staff-management/schedulers/999999',
      {
        headers: authHeaders(),
        body: { name: 'NotFound' },
      },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent scheduler (${response.status})`);
    } else {
      logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Update non-existent', error.message);
  }

  // Delete non-existent
  logTest('DELETE /api/v1/extensions/staff-management/schedulers/999999 - Not Found (404)');
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/extensions/staff-management/schedulers/999999',
      { headers: authHeaders() },
    );
    if (response.status === 404 || response.status === 400) {
      logPass(`Returns 404/400 for non-existent scheduler (${response.status})`);
    } else {
      logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Delete non-existent', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/extensions/staff-management/schedulers?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/extensions/staff-management/schedulers?fields=invalid-field', {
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

  logTest('POST /api/v1/extensions/staff-management/schedulers - Without Token (401)');
  try {
    const response = await makeRequest(
      'POST',
      '/api/v1/extensions/staff-management/schedulers',
      {
        headers: { 'x-tenant-id': TENANT_ID },
        body: minimalSchedulerPayload('Unauth'),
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

  printSummary('Staff Management Schedulers E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
