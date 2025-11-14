const { BASE_URL } = require('./config');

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

async function makeRequest(method, endpoint) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));
    return {
      status: response.status,
      body: data,
    };
  } catch (error) {
    throw new Error(`Request failed: ${error.message}`);
  }
}

async function runTests() {
  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[START] Starting Health Check E2E Tests', 'blue');
  log(`[URL] Base URL: ${BASE_URL}`, 'blue');
  log('═══════════════════════════════════════════════════════════\n', 'blue');

  // Test: Health check
  logTest('GET /api/v1/extensions/health - Health Check');
  try {
    const response = await makeRequest('GET', '/api/v1/extensions/health');

    if (response.status === 200) {
      logPass('Health check returns 200');
    } else {
      logFail('Health check', `Expected 200, received ${response.status}`);
    }
  } catch (error) {
    logFail('Health check', error.message);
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
