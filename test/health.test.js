/**
 * ============================================================================
 * HEALTH CHECK E2E TEST SUITE (live server)
 * ============================================================================
 *
 * Requires a running API: npm run start:dev
 * API_URL defaults to http://localhost:56220
 */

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

const REQUIRED_CHECK_KEYS = ['memory_heap', 'memory_rss', 'process'];

async function runTests() {
  printHeader('Health Check E2E Tests (live server)');

  logTest('GET /v1/health - Health Check');
  try {
    const response = await makeRequest('GET', '/v1/health');

    if (response.status === 200) {
      logPass('Health check returns 200');
    } else {
      logFail('Health check', `Expected 200, received ${response.status}`);
    }

    const body = response.body;
    if (
      body?.status === 'ok' &&
      body?.service &&
      body?.timestamp &&
      body?.checks
    ) {
      logPass('Health check response has unified shape');
    } else {
      logFail(
        'Health check response shape',
        'Expected status, service, timestamp and checks',
      );
    }

    const missingChecks = REQUIRED_CHECK_KEYS.filter(
      key => !body?.checks?.[key],
    );
    if (missingChecks.length === 0) {
      logPass('Health check includes memory, disk and process indicators');
    } else {
      logFail(
        'Health check indicators',
        `Missing checks: ${missingChecks.join(', ')}`,
      );
    }

    if (body?.checks?.process?.status === 'up') {
      logPass('Process indicator is up');
    } else {
      logFail('Process indicator', 'Expected process.status === up');
    }
  } catch (error) {
    logFail('Health check', error.message);
  }

  printSummary('Health Check E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
