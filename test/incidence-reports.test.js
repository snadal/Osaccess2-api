/**
 * ============================================================================
 * INCIDENCE REPORTS E2E TEST SUITE - INDEX
 * ============================================================================
 *
 * This test suite provides end-to-end testing for Incidence Report CRUD
 * operations and validations.
 *
 * TEST STRUCTURE:
 * ===============
 *
 * SETUP PHASE:
 * ------------
 * - POST /api/v1/extensions/auth/login - Admin Login
 *
 * SECTION 1: CREATE OPERATIONS
 * -----------------------------
 * - POST /api/v1/incidence-reports - Create Incidence Report (Success)
 * - POST /api/v1/incidence-reports - Create Incidence Report (Missing Fields) (400)
 * - POST /api/v1/incidence-reports - Create Incidence Report (Empty Fields) (400)
 * - POST /api/v1/incidence-reports - Create Incidence Report (Duplicate traceId) (409/400)
 *
 * SECTION 2: READ OPERATIONS
 * ---------------------------
 * - GET /api/v1/incidence-reports - List Incidence Reports (Success)
 * - GET /api/v1/incidence-reports/:id - Get Incidence Report by ID (Success)
 * - GET /api/v1/incidence-reports/:id - Get Incidence Report by ID (Not Found) (404)
 *
 * SECTION 3: DELETE OPERATIONS
 * ----------------------------
 * - DELETE /api/v1/incidence-reports/:id - Delete Incidence Report (Success)
 * - DELETE /api/v1/incidence-reports/:id - Delete Incidence Report (Not Found) (404)
 *
 * SECTION 4: AUTHENTICATION TESTS
 * --------------------------------
 * - POST /api/v1/incidence-reports - Create Incidence Report without Token (401)
 * - GET /api/v1/incidence-reports/:id - Get Incidence Report without Token (401)
 * - DELETE /api/v1/incidence-reports/:id - Delete Incidence Report without Token (401)
 *
 * ============================================================================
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
  printHeader('Incidence Reports E2E Tests');

  let adminToken = null;
  const createdIncidenceIds = [];

  // ==========================================
  // SETUP: LOGIN
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Admin Login', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /api/v1/extensions/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 200 && response.body.accessToken) {
      adminToken = response.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', `Status: ${response.status}`);
      log('\n[ERROR] Cannot proceed without admin token', 'red');
      exit();
    }
  } catch (error) {
    logFail('Admin login', error.message);
    log('\n[ERROR] Cannot proceed without admin token', 'red');
    exit();
  }

  const authHeaders = {
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  };

  // ==========================================
  // SECTION 1: CREATE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Create Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 1: Create incidence report - Success
  logTest('POST /api/v1/incidence-reports - Create Incidence Report (Success)');
  let baseTraceId = `trace-${Date.now()}`;
  let createdIncidenceId = null;
  try {
    const response = await makeRequest('POST', '/api/v1/incidence-reports', {
      headers: authHeaders,
      body: {
        traceId: baseTraceId,
        message: 'Test incidence message',
      },
    });

    if (response.status === 201 && response.body.data && response.body.data.id) {
      createdIncidenceId = response.body.data.id;
      createdIncidenceIds.push(createdIncidenceId);
      logPass(
        `Incidence report created successfully with ID: ${createdIncidenceId}`,
      );
    } else {
      logFail(
        'Create incidence report',
        `Expected 201, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create incidence report', error.message);
  }

  // Test 2: Create incidence report - Missing required fields
  logTest(
    'POST /api/v1/incidence-reports - Create Incidence Report (Missing Fields)',
  );
  try {
    const response = await makeRequest('POST', '/api/v1/incidence-reports', {
      headers: authHeaders,
      body: {
        message: 'Missing traceId field',
      },
    });

    if (response.status === 400) {
      logPass('Fails when required fields are missing');
    } else {
      logFail(
        'Create incidence report without required fields',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create incidence report without required fields', error.message);
  }

  // Test 3: Create incidence report - Empty required fields (should fail)
  logTest(
    'POST /api/v1/incidence-reports - Create Incidence Report (Empty Fields)',
  );
  try {
    const response = await makeRequest('POST', '/api/v1/incidence-reports', {
      headers: authHeaders,
      body: {
        traceId: '',
        message: '',
      },
    });

    if (response.status === 400) {
      logPass('Fails when required fields are empty');
    } else {
      logFail(
        'Create incidence report with empty fields',
        `Expected 400, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create incidence report with empty fields', error.message);
  }

  // Test 4: Create incidence report - Duplicate traceId
  if (baseTraceId) {
    logTest(
      'POST /api/v1/incidence-reports - Create Incidence Report (Duplicate traceId)',
    );
    try {
      const response = await makeRequest('POST', '/api/v1/incidence-reports', {
        headers: authHeaders,
        body: {
          traceId: baseTraceId,
          message: 'Another incidence with same traceId',
        },
      });

      if (response.status === 409 || response.status === 400) {
        logPass(
          `Fails when creating incidence report with duplicate traceId (${response.status})`,
        );
      } else {
        logFail(
          'Create incidence report with duplicate traceId',
          `Expected 400 or 409, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail(
        'Create incidence report with duplicate traceId',
        error.message,
      );
    }
  }

  // ==========================================
  // SECTION 2: READ OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Read Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 5: List incidence reports - Success
  logTest(
    'GET /api/v1/incidence-reports - List Incidence Reports (Success)',
  );
  try {
    const response = await makeRequest('GET', '/api/v1/incidence-reports', {
      headers: authHeaders,
    });

    if (response.status === 200 && Array.isArray(response.body.data)) {
      logPass(
        `Incidence reports list retrieved successfully (${response.body.data.length} reports)`,
      );
    } else {
      logFail(
        'List incidence reports',
        `Expected 200 with array, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('List incidence reports', error.message);
  }

  // Test 6: Get incidence report by ID - Success
  if (createdIncidenceId) {
    logTest(
      'GET /api/v1/incidence-reports/:id - Get Incidence Report by ID (Success)',
    );
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/incidence-reports/${createdIncidenceId}`,
        {
          headers: authHeaders,
        },
      );

      if (
        response.status === 200 &&
        response.body.data &&
        response.body.data.id === createdIncidenceId
      ) {
        logPass(
          `Incidence report retrieved successfully with ID: ${createdIncidenceId}`,
        );
      } else {
        logFail(
          'Get incidence report by ID',
          `Expected 200 with data, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Get incidence report by ID', error.message);
    }
  }

  // Test 7: Get incidence report by ID - Not found
  logTest(
    'GET /api/v1/incidence-reports/:id - Get Incidence Report by ID (Not Found)',
  );
  try {
    const response = await makeRequest(
      'GET',
      '/api/v1/incidence-reports/999999',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 404) {
      logPass('Returns 404 for non-existent incidence report');
    } else {
      logFail(
        'Get non-existent incidence report',
        `Expected 404, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Get non-existent incidence report', error.message);
  }

  // ==========================================
  // SECTION 3: DELETE OPERATIONS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Delete Operations', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 8: Delete incidence report - Success
  if (createdIncidenceId) {
    logTest(
      'DELETE /api/v1/incidence-reports/:id - Delete Incidence Report (Success)',
    );
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/incidence-reports/${createdIncidenceId}`,
        {
          headers: authHeaders,
        },
      );

      if (response.status === 200 || response.status === 204) {
        logPass('Incidence report deleted successfully');
      } else {
        logFail(
          'Delete incidence report',
          `Expected 200 or 204, received ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Delete incidence report', error.message);
    }
  }

  // Test 9: Delete incidence report - Not found
  logTest(
    'DELETE /api/v1/incidence-reports/:id - Delete Incidence Report (Not Found)',
  );
  try {
    const response = await makeRequest(
      'DELETE',
      '/api/v1/incidence-reports/999999',
      {
        headers: authHeaders,
      },
    );

    if (response.status === 404) {
      logPass('Returns 404 when deleting non-existent incidence report');
    } else {
      logFail(
        'Delete non-existent incidence report',
        `Expected 404, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Delete non-existent incidence report', error.message);
  }

  // Test: Invalid fields value (400)
  logTest('GET /api/v1/incidence-reports?fields=invalid-field - Invalid fields value (400)');
  try {
    const r = await makeRequest('GET', '/api/v1/incidence-reports?fields=invalid-field', {
      headers: authHeaders,
    });
    if (r.status === 400) {
      logPass('400 for invalid fields value');
    } else {
      logFail('Invalid fields value not rejected', `Expected 400, got ${r.status}`);
    }
  } catch (e) {
    logFail('Invalid fields value', e.message);
  }

  // ==========================================
  // SECTION 4: AUTHENTICATION TESTS
  // ==========================================

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication Tests', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  // Test 10: Create incidence report without token
  logTest(
    'POST /api/v1/incidence-reports - Create Incidence Report without Token (401)',
  );
  try {
    const response = await makeRequest('POST', '/api/v1/incidence-reports', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        traceId: `trace-no-token-${Date.now()}`,
        message: 'No token incidence',
      },
    });

    if (response.status === 401) {
      logPass('Fails to create incidence report without token (401)');
    } else {
      logFail(
        'Create incidence report without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Create incidence report without token', error.message);
  }

  // Test 11: Get incidence report without token
  logTest(
    'GET /api/v1/incidence-reports/:id - Get Incidence Report without Token (401)',
  );
  try {
    const response = await makeRequest(
      'GET',
      `/api/v1/incidence-reports/${createdIncidenceId || 1}`,
      {
        headers: { 'x-tenant-id': TENANT_ID },
      },
    );

    if (response.status === 401) {
      logPass('Fails to get incidence report without token (401)');
    } else {
      logFail(
        'Get incidence report without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Get incidence report without token', error.message);
  }

  // Test 12: Delete incidence report without token
  logTest(
    'DELETE /api/v1/incidence-reports/:id - Delete Incidence Report without Token (401)',
  );
  try {
    const response = await makeRequest(
      'DELETE',
      `/api/v1/incidence-reports/${createdIncidenceId || 1}`,
      {
        headers: { 'x-tenant-id': TENANT_ID },
      },
    );

    if (response.status === 401) {
      logPass('Fails to delete incidence report without token (401)');
    } else {
      logFail(
        'Delete incidence report without token',
        `Expected 401, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Delete incidence report without token', error.message);
  }

  // PRINT SUMMARY
  printSummary();
}

runTests().catch(handleFatalError);

