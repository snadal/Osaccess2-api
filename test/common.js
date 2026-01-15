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

/**
 * Creates a test context with logging and request utilities
 * @returns {Object} Test context with logging functions, request function, and state
 */
function createTestContext() {
  let passed = 0;
  let failed = 0;
  const failures = [];

  /**
   * Logs a message with optional color
   * @param {string} message - Message to log
   * @param {string} color - Color name (default: 'reset')
   */
  function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  /**
   * Logs a test name
   * @param {string} name - Test name
   */
  function logTest(name) {
    log(`\n[TEST] ${name}`, 'cyan');
  }

  /**
   * Logs a passing test
   * @param {string} message - Success message
   */
  function logPass(message) {
    log(`  [OK] ${message}`, 'green');
    passed++;
  }

  /**
   * Logs a failing test
   * @param {string} message - Failure message
   * @param {string} error - Optional error details
   */
  function logFail(message, error) {
    log(`  [FAIL] ${message}`, 'red');
    if (error) {
      log(`     Error: ${error}`, 'red');
    }
    failed++;
    failures.push({ test: message, error });
  }

  /**
   * Makes an HTTP request
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options (headers, body)
   * @returns {Promise<Object>} Response object with status, body, and headers
   */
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

  /**
   * Prints test summary
   * @param {string} testSuiteName - Name of the test suite
   */
  function printSummary(testSuiteName) {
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
  }

  /**
   * Prints test suite header
   * @param {string} testSuiteName - Name of the test suite
   */
  function printHeader(testSuiteName) {
    log('\n═══════════════════════════════════════════════════════════', 'blue');
    log(`[START] Starting ${testSuiteName}`, 'blue');
    log(`[URL] Base URL: ${BASE_URL}`, 'blue');
    log('═══════════════════════════════════════════════════════════\n', 'blue');
  }

  /**
   * Exits the process with appropriate exit code
   */
  function exit() {
    process.exit(failed > 0 ? 1 : 0);
  }

  /**
   * Handles fatal errors
   * @param {Error} error - Error object
   */
  function handleFatalError(error) {
    log(`\n[FATAL ERROR] ${error.message}`, 'red');
    process.exit(1);
  }

  return {
    log,
    logTest,
    logPass,
    logFail,
    makeRequest,
    printSummary,
    printHeader,
    exit,
    handleFatalError,
    getStats: () => ({ passed, failed, failures }),
  };
}

module.exports = {
  createTestContext,
  colors,
};
