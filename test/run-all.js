const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { createTestContext } = require('./common');
const { BASE_URL } = require('./config');

const { log } = createTestContext();

async function waitForApi(maxAttempts = 30, delayMs = 1000) {
    const url = `${BASE_URL}/v1/health`;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const response = await fetch(url);
            if (response.ok) {
                log(`[OK] API reachable at ${BASE_URL} (attempt ${attempt})`, 'green');
                return true;
            }
        } catch {
            // retry
        }
        if (attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
    }
    log(
        `[WARN] API not reachable at ${BASE_URL} after ${maxAttempts}s — suites may fail with "fetch failed"`,
        'yellow',
    );
    return false;
}

async function runTest(file) {
    log(`\n[RUN] Running ${file}...`, 'cyan');

    const result = spawnSync(process.execPath, [path.join(__dirname, file)], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        maxBuffer: 10 * 1024 * 1024,
        windowsHide: true,
    });

    const output = `${result.stdout || ''}${result.stderr || ''}`;
    if (output) {
        process.stdout.write(output);
    }

    const code = result.status ?? 1;
    const summary = parseTestSummary(output, file);

    return {
        code,
        summary,
        output,
        errorOutput: result.stderr || '',
    };
}

function parseTestSummary(output, filename) {
    // Strip ANSI codes for parsing
    const cleanOutput = output.replace(/\x1b\[[0-9;]*m/g, '');

    // Look for summary pattern: [PASS] Passed: X, [FAIL] Failed: Y, [TOTAL] Total: Z
    const passMatch = cleanOutput.match(/\[PASS\]\s+Passed:\s+(\d+)/);
    const failMatch = cleanOutput.match(/\[FAIL\]\s+Failed:\s+(\d+)/);
    const totalMatch = cleanOutput.match(/\[TOTAL\]\s+Total:\s+(\d+)/);

    const passed = passMatch ? parseInt(passMatch[1], 10) : 0;
    const failed = failMatch ? parseInt(failMatch[1], 10) : 0;
    const total = totalMatch ? parseInt(totalMatch[1], 10) : passed + failed;

    // Parse failed test details - find all [FAIL] test lines with their error messages
    const failedTests = [];

    // Pattern: Find all [FAIL] lines that are actual test names (not summary lines)
    // We need to avoid matching "Failed: X" or "Failed Tests:" summary lines
    // Valid test names typically don't start with "Failed" or numbers
    const failLinePattern = /\[FAIL\]\s+(?!Failed[Test:]*|[0-9]+)(.+)$/gm;
    let match;

    // Use Set to deduplicate
    const seenTests = new Set();

    while ((match = failLinePattern.exec(cleanOutput)) !== null) {
        const fullLine = match[0];
        const testName = match[1].trim();

        // Skip if test name is too short or looks like a summary line
        if (testName.length < 3 || testName.match(/^(Failed|Tests|Suite)/i)) {
            continue;
        }

        // Skip duplicates
        if (seenTests.has(testName)) {
            continue;
        }
        seenTests.add(testName);

        // Extract the Error line that follows the [FAIL] line
        // Look for the Error line in the next few lines
        const afterFailIndex = match.index + fullLine.length;
        const nextLines = cleanOutput.substring(afterFailIndex, afterFailIndex + 500);
        const errorMatch = nextLines.match(/\n\s+Error:\s+(.+?)$/m);
        const errMatch = nextLines.match(/\n\s+\[ERR\]\s+(.+?)$/m);

        const errorMsg = errorMatch ? errorMatch[1].trim() : 'unknown error';
        const errInfo = errMatch ? errMatch[1].trim() : '';

        // Extract expected/received from error message if possible
        let expected = 'expected';
        let received = 'unknown';
        let detail = null;
        let instance = null;
        let errorStatus = null;
        let title = null;

        // Pattern: "Expected 200, received 404" or "Expected 200 with isFavorite=true, received 404"
        const expectedReceivedMatch = errorMsg.match(/Expected\s+([^,]+),\s+received\s+(\d+)/i);
        if (expectedReceivedMatch) {
            expected = expectedReceivedMatch[1];
            received = expectedReceivedMatch[2];
        }
        // Pattern: "Status: 404"
        else if (errorMsg.match(/^Status:\s+(\d+)$/)) {
            expected = 'expected';
            received = errorMsg.match(/^Status:\s+(\d+)$/)[1];
        }
        // Pattern: "404 - Not Found" or similar
        else if (errorMsg.match(/^(\d+)\s+-/)) {
            expected = 'expected';
            received = errorMsg.match(/^(\d+)\s+-/)[1];
        }
        // Pattern: "Could not create..."
        else if (errorMsg.startsWith('Could not')) {
            expected = 'success';
            received = 'error';
        }

        // Parse [ERR] line for API error details
        if (errInfo) {
            const statusMatch = errInfo.match(/status=(\d+)/);
            const detailMatch = errInfo.match(/detail=([^,]+)/);
            const instanceMatch = errInfo.match(/instance=([^,]+)/);
            const titleMatch = errInfo.match(/title=([^,]+)/);

            if (statusMatch) errorStatus = statusMatch[1];
            if (detailMatch) detail = detailMatch[1];
            if (instanceMatch) instance = instanceMatch[1];
            if (titleMatch) title = titleMatch[1];
        }

        failedTests.push({
            name: testName,
            expected: expected,
            received: received,
            fullError: errorMsg,
            detail: detail,
            instance: instance,
            errorStatus: errorStatus,
            title: title
        });
    }

    return { passed, failed, total, filename, failedTests };
}

function getTimestamp() {
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function writeTestReport({ tests, results, totalFailedSuites, totalPassed, totalFailed, totalTests }) {
    const logDir = path.join(__dirname, 'log');
    fs.mkdirSync(logDir, { recursive: true });
    const filename = `e2e-${getTimestamp()}.txt`;
    const filePath = path.join(logDir, filename);
    const stripAnsi = (text) =>
        text.replace(
            // eslint-disable-next-line no-control-regex
            /\u001b\[[0-9;]*m/g,
            '',
        );

    const lines = [];
    lines.push('E2E Test Report');
    lines.push(`Date: ${new Date().toISOString()}`);
    lines.push(`Test Files: ${tests.length}`);
    lines.push(`Suites Passed: ${tests.length - totalFailedSuites}`);
    lines.push(`Suites Failed: ${totalFailedSuites}`);
    lines.push(`Total Tests: ${totalTests}`);
    lines.push(`Passed: ${totalPassed}`);
    lines.push(`Failed: ${totalFailed}`);
    lines.push('');

    lines.push('Per-Test Summary');
    results.forEach((result) => {
        lines.push(`- ${result.summary.filename}: Passed ${result.summary.passed}, Failed ${result.summary.failed}, Total ${result.summary.total}, Exit ${result.code}`);
    });
    lines.push('');

    // Failed-only summary section
    const failedResults = results.filter((result) => result.summary.failed > 0 || result.code !== 0);
    if (failedResults.length > 0) {
        lines.push('Failed Suites Summary');
        failedResults.forEach((result) => {
            lines.push(`- ${result.summary.filename}: Failed ${result.summary.failed} of ${result.summary.total} (Exit ${result.code})`);
        });
        lines.push('');

        // Detailed failed tests with module info
        lines.push('Failed Tests Detail');
        let globalTestIndex = 1;
        failedResults.forEach((result) => {
            // Only show the parsed failed tests list (no duplicate raw output)
            if (result.summary.failedTests && result.summary.failedTests.length > 0) {
                result.summary.failedTests.forEach((test) => {
                    lines.push(`  ${globalTestIndex}. [${result.summary.filename}] ${test.name}`);
                    lines.push(`     Expected: ${test.expected}`);
                    lines.push(`     Received: ${test.received}`);
                    if (test.fullError) {
                        lines.push(`     Error: ${test.fullError}`);
                    }
                    // Show API error details (detail, status, instance)
                    if (test.detail || test.instance || test.errorStatus || test.title) {
                        const apiDetails = [];
                        if (test.errorStatus) apiDetails.push(`Status: ${test.errorStatus}`);
                        if (test.title) apiDetails.push(`Title: ${test.title}`);
                        if (test.detail) apiDetails.push(`Detail: ${test.detail}`);
                        if (test.instance) apiDetails.push(`Instance: ${test.instance}`);
                        lines.push(`     API Error: ${apiDetails.join(' | ')}`);
                    }
                    globalTestIndex++;
                });
            } else if (result.summary.failed > 0) {
                // If parsing failed but we know there are failures, show generic message
                lines.push(`  ${globalTestIndex}. [${result.summary.filename}] ${result.summary.failed} test(s) failed`);
                globalTestIndex++;
            }
        });
        lines.push('');
    }

    results.forEach((result) => {
        lines.push('═══════════════════════════════════════════════════════════');
        lines.push(`OUTPUT: ${result.summary.filename}`);
        lines.push('═══════════════════════════════════════════════════════════');
        if (result.output) {
            lines.push(stripAnsi(result.output).trimEnd());
        }
        if (result.errorOutput) {
            lines.push('');
            lines.push('--- STDERR ---');
            lines.push(stripAnsi(result.errorOutput).trimEnd());
        }
        lines.push('');
    });

    fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
    log(`[LOG] Test report written to ${filePath}`, 'blue');
}

function isSuiteSuccessful(result) {
    if (result.summary.failed > 0) {
        return false;
    }

    const cleanOutput = (result.output || '').replace(/\x1b\[[0-9;]*m/g, '');
    if (result.summary.total === 0 && /\[FAIL\]/.test(cleanOutput)) {
        return false;
    }

    if (result.summary.total === 0) {
        return result.code === 0;
    }

    if (result.summary.passed > 0 && result.summary.failed === 0) {
        return true;
    }

    return result.code === 0;
}

async function main() {
    log('\n═══════════════════════════════════════════════════════════', 'blue');
    log('[START] Running All E2E Tests', 'blue');
    log('═══════════════════════════════════════════════════════════\n', 'blue');

    await waitForApi();

    const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
    const { ensureActiveBuildingCapacity } = require('./helpers/e2e-buildings');
    try {
        const loginResponse = await fetch(`${BASE_URL}/v1/extensions/iam/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-tenant-id': TENANT_ID },
            body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
        });
        const loginBody = await loginResponse.json();
        if (loginResponse.ok && loginBody.accessToken) {
            await ensureActiveBuildingCapacity({
                makeRequest: async (method, endpoint, options = {}) => {
                    const response = await fetch(`${BASE_URL}${endpoint}`, {
                        method,
                        headers: {
                            'Content-Type': 'application/json',
                            ...options.headers,
                        },
                        body: options.body ? JSON.stringify(options.body) : undefined,
                    });
                    return {
                        status: response.status,
                        body: await response.json().catch(() => ({})),
                    };
                },
                authHeaders: token => ({
                    'x-tenant-id': TENANT_ID,
                    Authorization: `Bearer ${token}`,
                }),
                token: loginBody.accessToken,
            });
            log('[OK] Tenant building capacity prepared for E2E', 'green');
        }
    } catch (error) {
        log(`[WARN] Could not prepare tenant building capacity: ${error.message}`, 'yellow');
    }

    const tests = [
      'health.test.js',
      'migrations.test.js',
      'auth.test.js',
      'users.test.js',
      'roles.test.js',
      'buildings.test.js',
      'floors.test.js',
      'spaces.test.js',
      'subspaces.test.js',
      'lockslots.test.js',
      'access-profiles.test.js',
      // incidence-reports: sin HTTP core público equivalente
      'card-readers.test.js',
      'settings.test.js',
      'space-tags.test.js',
      'space-groups.test.js',
      'access-policies.test.js',
      'access-schedulers.test.js',
      'staff-users.test.js',
      'staff-access-profiles.test.js',
      'staff-roles.test.js',
      'rbac-rights.test.js',
      'staff-access-policies.test.js',
      'staff-access-schedulers.test.js',
      'staff-access-credentials.test.js',
      'online-access-queues.test.js',
      'staff-keys.test.js',
      'hotel-users.test.js',
      'hotel-access-policies.test.js',
      'hotel-access-credentials.test.js',
    ];
    const testResults = [];
    const rawResults = [];
    let totalFailedSuites = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    let totalTests = 0;

    for (const test of tests) {
        const result = await runTest(test);
        testResults.push(result.summary);
        rawResults.push(result);

        if (!isSuiteSuccessful(result)) {
            totalFailedSuites++;
        }

        totalPassed += result.summary.passed;
        totalFailed += result.summary.failed;
        totalTests += result.summary.total;
    }

    // Per-test summaries
    log('\n═══════════════════════════════════════════════════════════', 'blue');
    log('[SUMMARY] Per-Test Summary', 'blue');
    log('═══════════════════════════════════════════════════════════', 'blue');

    testResults.forEach((result) => {
        const raw = rawResults.find((entry) => entry.summary.filename === result.filename);
        const success = raw ? isSuiteSuccessful(raw) : result.failed === 0;
        const status = success ? 'green' : 'red';
        const statusIcon = success ? '[OK]' : '[FAIL]';
        log(`${statusIcon} ${result.filename}`, status);
        log(`  Passed: ${result.passed}`, 'green');
        log(`  Failed: ${result.failed}`, result.failed > 0 ? 'red' : 'green');
        log(`  Total: ${result.total}`, 'blue');
        log('', 'reset');
    });

    // Failed-only summary section (all modules in one place)
    const failedSummaries = testResults.filter((result) => result.failed > 0);
    if (failedSummaries.length > 0) {
        log('═══════════════════════════════════════════════════════════', 'blue');
        log('[SUMMARY] Failed Suites Summary', 'blue');
        log('═══════════════════════════════════════════════════════════', 'blue');
        failedSummaries.forEach((result) => {
            log(`[FAIL] ${result.filename} -> Failed: ${result.failed} of ${result.total}`, 'red');
            // Show detailed errors
            if (result.failedTests && result.failedTests.length > 0) {
                result.failedTests.forEach((test, index) => {
                    log(`  ${index + 1}. ${test.name}`, 'yellow');
                    log(`     Expected ${test.expected}, received ${test.received}`, 'yellow');
                });
            }
        });
        log('', 'reset');
    }

    // Final summary
    log('\n═══════════════════════════════════════════════════════════', 'blue');
    log('[SUMMARY] Final Summary', 'blue');
    log('═══════════════════════════════════════════════════════════', 'blue');
    log(`Test Files: ${tests.length}`, 'blue');
    log(`  [OK] Passed: ${tests.length - totalFailedSuites}`, 'green');
    log(`  [FAIL] Failed: ${totalFailedSuites}`, totalFailedSuites > 0 ? 'red' : 'green');
    log('', 'reset');
    log(`Total Tests: ${totalTests}`, 'blue');
    log(`  [PASS] Passed: ${totalPassed}`, 'green');
    log(`  [FAIL] Failed: ${totalFailed}`, totalFailed > 0 ? 'red' : 'green');
    log('', 'reset');

    if (totalFailedSuites === 0 && totalFailed === 0) {
        log('[OK] All tests passed successfully', 'green');
    } else {
        log(`[FAIL] ${totalFailedSuites} test suite(s) failed, ${totalFailed} test(s) failed`, 'red');
    }

    writeTestReport({
        tests,
        results: rawResults,
        totalFailedSuites,
        totalPassed,
        totalFailed,
        totalTests,
    });

    log('\n', 'reset');
    process.exit(totalFailedSuites > 0 || totalFailed > 0 ? 1 : 0);
}

main().catch((error) => {
    log(`\n[FATAL ERROR] ${error.message}`, 'red');
    process.exit(1);
});

