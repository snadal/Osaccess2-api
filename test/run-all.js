const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { createTestContext } = require('./common');

const { log } = createTestContext();

async function runTest(file) {
    return new Promise((resolve) => {
        log(`\n[RUN] Running ${file}...`, 'cyan');

        let output = '';
        let errorOutput = '';

        const testProcess = spawn('node', [path.join(__dirname, file)], {
            shell: true,
        });

        testProcess.stdout.on('data', (data) => {
            const text = data.toString();
            output += text;
            process.stdout.write(text); // Show output in real-time
        });

        testProcess.stderr.on('data', (data) => {
            const text = data.toString();
            errorOutput += text;
            process.stderr.write(text); // Show errors in real-time
        });

        testProcess.on('close', (code) => {
            // Parse summary from output
            const summary = parseTestSummary(output, file);
            resolve({ code, summary, output, errorOutput });
        });

        testProcess.on('error', (error) => {
            log(`[ERROR] Error running ${file}: ${error.message}`, 'red');
            resolve({
                code: 1,
                summary: { passed: 0, failed: 0, total: 0, filename: file },
                output: '',
                errorOutput: error.message,
            });
        });
    });
}

function parseTestSummary(output, filename) {
    // Look for summary pattern: [PASS] Passed: X, [FAIL] Failed: Y, [TOTAL] Total: Z
    const passMatch = output.match(/\[PASS\]\s+Passed:\s+(\d+)/);
    const failMatch = output.match(/\[FAIL\]\s+Failed:\s+(\d+)/);
    const totalMatch = output.match(/\[TOTAL\]\s+Total:\s+(\d+)/);

    const passed = passMatch ? parseInt(passMatch[1], 10) : 0;
    const failed = failMatch ? parseInt(failMatch[1], 10) : 0;
    const total = totalMatch ? parseInt(totalMatch[1], 10) : passed + failed;

    return { passed, failed, total, filename };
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

async function main() {
    log('\n═══════════════════════════════════════════════════════════', 'blue');
    log('[START] Running All E2E Tests', 'blue');
    log('═══════════════════════════════════════════════════════════\n', 'blue');

    const tests = [
      'health.test.js',
      'auth.test.js',
      'users.test.js',
      'roles.test.js',
      'buildings.test.js',
      'floors.test.js',
      'spaces.test.js',
      'subspaces.test.js',
      'lockslots.test.js',
      'profiles.test.js',
      'email-templates.test.js',
      'card-readers.test.js',
      'gateway-slots.test.js',
      'extension-settings.test.js',
      'incidence-reports.test.js',
      'space-tags.test.js',
      'permissions.test.js',
      'schedulers.test.js',
      'staff-management-users.test.js',
      'staff-management-profiles.test.js',
      'staff-management-roles.test.js',
      'staff-management-permissions.test.js',
      'staff-management-schedulers.test.js',
      'staff-management-methods.test.js',
      'staff-management-keys.test.js',
      'hotel-management-users.test.js',
      'hotel-management-permissions.test.js',
      'hotel-management-methods.test.js',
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

        if (result.code !== 0) {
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
        const status = result.failed === 0 ? 'green' : 'red';
        const statusIcon = result.failed === 0 ? '[OK]' : '[FAIL]';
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

