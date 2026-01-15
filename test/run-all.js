const { spawn } = require('child_process');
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
            resolve({ code, summary });
        });

        testProcess.on('error', (error) => {
            log(`[ERROR] Error running ${file}: ${error.message}`, 'red');
            resolve({ code: 1, summary: { passed: 0, failed: 0, total: 0 } });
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

async function main() {
    log('\n═══════════════════════════════════════════════════════════', 'blue');
    log('[START] Running All E2E Tests', 'blue');
    log('═══════════════════════════════════════════════════════════\n', 'blue');

    const tests = [
      'health.test.js',
      'auth.test.js',
      'users.test.js',
      'roles.test.js',
      'zones.test.js',
      'floors.test.js',
      'spaces.test.js',
      'subspaces.test.js',
      'lockslots.test.js',
      'profiles.test.js',
      'email-templates.test.js',
      'card-readers.test.js',
      'gateway-slots.test.js',
      'extension-settings.test.js',
    ];
    const testResults = [];
    let totalFailedSuites = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    let totalTests = 0;

    for (const test of tests) {
        const result = await runTest(test);
        testResults.push(result.summary);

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

    log('\n', 'reset');
    process.exit(totalFailedSuites > 0 || totalFailed > 0 ? 1 : 0);
}

main().catch((error) => {
    log(`\n[FATAL ERROR] ${error.message}`, 'red');
    process.exit(1);
});

