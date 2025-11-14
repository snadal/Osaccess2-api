const { BASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');

// Console colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

let passed = 0;
let failed = 0;
const failures = [];

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name) {
  log(`\n[TEST] ${name}`, 'cyan');
}

function logPass(message) {
  log(`  [OK] ${message}`, 'green');
  passed++;
}

function logFail(message, error) {
  log(`  [FAIL] ${message}`, 'red');
  if (error) {
    log(`     Error: ${error}`, 'red');
  }
  failed++;
  failures.push({ test: message, error });
}

async function makeRequest(method, endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));
    return {
      status: response.status,
      body: data,
      headers: response.headers,
    };
  } catch (error) {
    throw new Error(`Request failed: ${error.message}`);
  }
}

async function runTests() {
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[START] Starting Authentication E2E Tests', 'blue');
  log(`[URL] Base URL: ${BASE_URL}`, 'blue');
  log('═══════════════════════════════════════════════════════════\n', 'blue');

  // Test 1: Successful login
  logTest('POST /api/v1/extensions/auth/login - Successful Login');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Invalid Email (400)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Missing Email (400)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Missing Password (400)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Empty Body (400)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Incorrect Password (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Non-existent Email (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Incorrect Credentials (401)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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
  logTest('POST /api/v1/extensions/auth/login - Missing x-tenant-id Header (404)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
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

  // Test 10: Non-existent tenant
  logTest('POST /api/v1/extensions/auth/login - Non-existent Tenant (404)');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
      headers: { 'x-tenant-id': 'nonexistent-tenant' },
      body: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      },
    });

    if (response.status === 404) {
      logPass('Fails with non-existent tenant');
    } else {
      logFail('Non-existent tenant', `Expected 404, received ${response.status}`);
    }
  } catch (error) {
    logFail('Non-existent tenant', error.message);
  }

  // Summary
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SUMMARY] Test Summary', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');
  log(`[PASS] Passed: ${passed}`, 'green');
  log(`[FAIL] Failed: ${failed}`, failed > 0 ? 'red' : 'green');
  log(`[TOTAL] Total: ${passed + failed}`, 'blue');

  if (failures.length > 0) {
    log('\n[FAIL] Failed Tests:', 'red');
    failures.forEach((failure, index) => {
      log(`  ${index + 1}. ${failure.test}`, 'red');
      if (failure.error) {
        log(`     ${failure.error}`, 'yellow');
      }
    });
  }

  log('\n', 'reset');
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch((error) => {
  log(`\n[FATAL ERROR] ${error.message}`, 'red');
  process.exit(1);
});

