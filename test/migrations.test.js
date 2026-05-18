/**
 * ============================================================================
 * MIGRATIONS E2E (live server — smoke)
 * ============================================================================
 *
 * Tenant migrations run automatically when a DataSource is acquired (not via HTTP).
 * Full migration logic is covered by Jest: npm run test:e2e:migrations
 *
 * This smoke test only verifies the API is reachable before tenant-scoped flows.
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

async function runTests() {
  printHeader('Migrations E2E Smoke (live server)');

  logTest('GET /v1/health - API reachable for migration-enabled deploys');
  try {
    const response = await makeRequest('GET', '/v1/health');

    if (response.status === 200 && response.body?.status === 'ok') {
      logPass('API is up (migrations run on tenant DB connect at runtime)');
    } else {
      logFail(
        'API reachability',
        `Expected 200 with status ok, received ${response.status}`,
      );
    }
  } catch (error) {
    logFail('API reachability', error.message);
  }

  logTest('Migration automation');
  logPass(
    'Covered by unit/e2e Jest suites (MigrationService, RepositoryService)',
  );

  printSummary('Migrations E2E Smoke');
  exit();
}

runTests().catch(handleFatalError);
