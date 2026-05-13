/**
 * ============================================================================
 * AUTHENTICATION E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite provides comprehensive end-to-end testing for authentication
 * endpoints and login functionality.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * AUTHENTICATION TESTS:
 * ---------------------
 * - POST /v1/extensions/iam/auth/login - Successful Login (200)
 * - POST /v1/extensions/iam/auth/login - Invalid Email Format (400)
 * - POST /v1/extensions/iam/auth/login - Missing Email (400)
 * - POST /v1/extensions/iam/auth/login - Missing Password (400)
 * - POST /v1/extensions/iam/auth/login - Empty Body (400)
 * - POST /v1/extensions/iam/auth/login - Incorrect Password (401)
 * - POST /v1/extensions/iam/auth/login - Non-existent Email (401)
 * - POST /v1/extensions/iam/auth/login - Incorrect Credentials (401)
 * - POST /v1/extensions/iam/auth/login - Missing x-tenant-id Header (404)
 * - POST /v1/extensions/iam/auth/login - Non-existent Tenant (404 or 503)
 * 
 * ============================================================================
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Authentication E2E Tests');

  // Test 1: Successful login
  logTest('POST /v1/extensions/iam/auth/login - Successful Login');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 200 && response.body.accessToken) {
      logPass('Successful login with valid credentials');
    } else {
      logFail('Successful login', `Status: ${response.status}, Body: ${JSON.stringify(response.body)}`);
    }
  } catch (error) {
    logFail('Successful login', error.message);
  }

  // Test 2: Invalid email (incorrect format)
  logTest('POST /v1/extensions/iam/auth/login - Invalid Email (400)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: 'invalid-email',
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 400) {
      logPass('Fails with invalid email (incorrect format)');
    } else {
      logFail('Invalid email', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Invalid email', error.message);
  }

  // Test 3: Missing email
  logTest('POST /v1/extensions/iam/auth/login - Missing Email (400)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 400) {
      logPass('Fails without email');
    } else {
      logFail('Missing email', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Missing email', error.message);
  }

  // Test 4: Missing password
  logTest('POST /v1/extensions/iam/auth/login - Missing Password (400)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: ADMIN_EMAIL,
      },
    });

    if (response.status === 400) {
      logPass('Fails without password');
    } else {
      logFail('Missing password', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Missing password', error.message);
  }

  // Test 5: Empty body
  logTest('POST /v1/extensions/iam/auth/login - Empty Body (400)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {},
    });

    if (response.status === 400) {
      logPass('Fails with empty body');
    } else {
      logFail('Empty body', `Expected 400, received ${response.status}`);
    }
  } catch (error) {
    logFail('Empty body', error.message);
  }

  // Test 6: Incorrect password
  logTest('POST /v1/extensions/iam/auth/login - Incorrect Password (401)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: ADMIN_EMAIL,
        password: 'wrong-password',
      },
    });

    if (response.status === 401) {
      logPass('Fails with incorrect password');
    } else {
      logFail('Incorrect password', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Incorrect password', error.message);
  }

  // Test 7: Non-existent email
  logTest('POST /v1/extensions/iam/auth/login - Non-existent Email (401)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: 'nonexistent@example.com',
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 401) {
      logPass('Fails with non-existent email');
    } else {
      logFail('Non-existent email', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Non-existent email', error.message);
  }

  // Test 8: Both email and password incorrect
  logTest('POST /v1/extensions/iam/auth/login - Incorrect Credentials (401)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: {
        email: 'nonexistent@example.com',
        password: 'wrong-password',
      },
    });

    if (response.status === 401) {
      logPass('Fails with both credentials incorrect');
    } else {
      logFail('Incorrect credentials', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Incorrect credentials', error.message);
  }

  // Test 9: Missing x-tenant-id header
  logTest('POST /v1/extensions/iam/auth/login - Missing x-tenant-id Header (404)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 404) {
      logPass('Fails without x-tenant-id header');
    } else {
      logFail('Missing x-tenant-id', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Missing x-tenant-id', error.message);
  }

  // Test 10: Non-existent / unresolvable tenant (x-tenant-id subdomain unknown to OSAdmin → 503;
  // tenant missing after resolution → 404 per TenantValidationInterceptor)
  logTest('POST /v1/extensions/iam/auth/login - Non-existent Tenant (404 or 503)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': 'nonexistent-tenant' },
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 404 || response.status === 503) {
      logPass('Fails with non-existent or unresolvable tenant');
    } else {
      logFail(
        'Non-existent tenant',
        `Expected 404 or 503, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('Non-existent tenant', error.message);
  }

  // Summary
  printSummary('Authentication E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);

