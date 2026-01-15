/**
 * ============================================================================
 * HEALTH CHECK E2E TEST SUITE - INDEX
 * ============================================================================
 * 
 * This test suite verifies the health check endpoint functionality.
 * 
 * TEST STRUCTURE:
 * ===============
 * 
 * HEALTH CHECK TESTS:
 * -------------------
 * - GET /api/v1/extensions/health - Health Check
 *   - Verifies the health endpoint returns 200 status
 * 
 * ============================================================================
 */

const { createTestContext } = require('./common');

const { log, logTest, logPass, logFail, makeRequest, printSummary, printHeader, exit, handleFatalError } = createTestContext();

async function runTests() {
  printHeader('Health Check E2E Tests');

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
  printSummary('Health Check E2E Tests');
  exit();
}

// Run tests
runTests().catch(handleFatalError);
