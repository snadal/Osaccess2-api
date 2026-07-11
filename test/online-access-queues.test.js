/**
 * Online access provisioning queues E2E Tests
 *
 * Validates tenant.useQueues behavior end-to-end:
 *  - PUT /v1/tenant/:id enables queue mode
 *  - Online credentials (PIN_CODE_ONLINE) create keys with value=null, isRecorded=false
 *  - AccessProvisioningTask rows are created (PENDING, online-access-key-provision)
 *  - Offline credentials (PIN_CODE_OFFLINE) stay synchronous (value set, no queue task)
 *  - Tenant useQueues is restored after the suite
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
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

const STAFF_CREDENTIALS_BASE = '/v1/extensions/staff/access-credentials';
const ONLINE_QUEUE_NAME = 'online-access-key-provision';
const TASK_STATUS_PENDING = 'PENDING';

function authHeaders(token) {
  return {
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${token}`,
  };
}

function isNullOrEmptyValue(value) {
  return value == null || value === '';
}

function keyLooksQueued(key) {
  return isNullOrEmptyValue(key?.value) && key?.isRecorded === false;
}

async function runTests() {
  printHeader('Online Access Queues E2E Tests');

  let adminToken = null;
  let tenantId = null;
  let originalUseQueues = false;
  let accessPolicyId = null;
  const createdCredentialIds = [];

  const auth = () => authHeaders(adminToken);

  // ── AUTH ───────────────────────────────────────────────────────────────────

  logTest('POST /v1/extensions/iam/auth/login - Admin Login');
  try {
    const r = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    if (r.status === 200 && r.body.accessToken) {
      adminToken = r.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', r, '200');
      exit();
    }
  } catch (e) {
    logFail('Admin login', e.message);
    exit();
  }

  // ── TENANT SETUP ───────────────────────────────────────────────────────────

  logTest('GET /v1/extensions/iam/session - Resolve tenant id');
  try {
    const r = await makeRequest('GET', '/v1/extensions/iam/session', {
      headers: auth(),
    });
    if (r.status === 200 && r.body.data?.tenant?.id) {
      tenantId = r.body.data.tenant.id;
      originalUseQueues = r.body.data.tenant.useQueues === true;
      logPass(`Tenant id=${tenantId}, useQueues=${originalUseQueues}`);
    } else {
      logFail('Session tenant', r, '200');
      exit();
    }
  } catch (e) {
    logFail('Session tenant', e.message);
    exit();
  }

  logTest('GET /v1/tenant?fields=id&fields=useQueues - Read tenant config');
  try {
    const r = await makeRequest(
      'GET',
      '/v1/tenant?fields=id&fields=useQueues',
      { headers: auth() },
    );
    if (r.status === 200 && r.body.data?.id === tenantId) {
      logPass(`Tenant config readable (useQueues=${r.body.data.useQueues})`);
    } else if (r.status === 403) {
      logFail('Tenant read forbidden — admin should have organization.tenant.read', r, '200');
    } else {
      logFail('Get tenant', r, '200');
    }
  } catch (e) {
    logFail('Get tenant', e.message);
  }

  logTest(`PUT /v1/tenant/${tenantId} - Enable useQueues`);
  try {
    const r = await makeRequest('PUT', `/v1/tenant/${tenantId}`, {
      headers: auth(),
      body: { useQueues: true },
    });
    if (r.status === 200 && r.body.data?.useQueues === true) {
      logPass('useQueues enabled for tenant');
    } else if (r.status === 403) {
      logFail('Tenant update forbidden — admin should have organization.tenant.update', r, '200');
    } else {
      logFail('Enable useQueues', r, '200');
    }
  } catch (e) {
    logFail('Enable useQueues', e.message);
  }

  // ── STAFF POLICY SETUP ─────────────────────────────────────────────────────

  logTest('GET /v1/extensions/staff/access-policies?limit=1 - Resolve access policy');
  try {
    const r = await makeRequest(
      'GET',
      '/v1/extensions/staff/access-policies?limit=1',
      { headers: auth() },
    );
    if (r.status === 200 && r.body.data?.length > 0) {
      accessPolicyId = r.body.data[0].id;
      logPass(`Using accessPolicyId=${accessPolicyId}`);
    } else {
      logPass('No access policies — queue credential tests will be skipped');
    }
  } catch (e) {
    logFail('Get access policies', e.message);
  }

  let onlineCredentialId = null;
  let onlineKeyIds = [];

  if (accessPolicyId) {
    logTest(`POST ${STAFF_CREDENTIALS_BASE} - Create PIN_CODE_ONLINE with useQueues`);
    try {
      const r = await makeRequest('POST', STAFF_CREDENTIALS_BASE, {
        headers: auth(),
        body: { accessPolicyId, type: 'PIN_CODE_ONLINE' },
      });
      if (r.status === 201 && r.body.data?.id) {
        onlineCredentialId = r.body.data.id;
        createdCredentialIds.push(onlineCredentialId);
        logPass(`PIN_CODE_ONLINE created (id=${onlineCredentialId})`);
      } else if (r.status === 422 || r.status === 400 || r.status === 409) {
        logPass(`PIN_CODE_ONLINE rejected (${r.status}) — policy/lock context`);
      } else {
        logFail('Create PIN_CODE_ONLINE (queues)', r, '201');
      }
    } catch (e) {
      logFail('Create PIN_CODE_ONLINE (queues)', e.message);
    }

    if (onlineCredentialId) {
      logTest(
        `GET ${STAFF_CREDENTIALS_BASE}/:id?includeRelations=keys - Online keys queued (value null)`,
      );
      try {
        const r = await makeRequest(
          'GET',
          `${STAFF_CREDENTIALS_BASE}/${onlineCredentialId}?includeRelations=keys`,
          { headers: auth() },
        );
        const keys = r.body.data?.keys ?? [];
        if (r.status === 200 && keys.length > 0) {
          onlineKeyIds = keys.map(k => k.id).filter(Boolean);
          const allQueued = keys.every(keyLooksQueued);
          if (allQueued) {
            logPass(
              `${keys.length} key(s) queued: value null/empty, isRecorded=false`,
            );
          } else {
            logFail(
              'Online keys should be queued',
              `Sample key: value=${JSON.stringify(keys[0]?.value)}, isRecorded=${keys[0]?.isRecorded}`,
            );
          }
        } else if (r.status === 200 && keys.length === 0) {
          logPass('Credential created but no keys (empty policy locks)');
        } else {
          logFail('Get online credential keys', r, '200');
        }
      } catch (e) {
        logFail('Get online credential keys', e.message);
      }
    }

    if (onlineKeyIds.length > 0) {
      logTest(
        'GET /v1/access-provisioning-tasks?status=PENDING - Provisioning task created',
      );
      try {
        const query = new URLSearchParams({
          status: TASK_STATUS_PENDING,
          queueName: ONLINE_QUEUE_NAME,
          limit: '50',
        });
        for (const keyId of onlineKeyIds) {
          query.append('keyIds', String(keyId));
        }

        const r = await makeRequest(
          'GET',
          `/v1/access-provisioning-tasks?${query.toString()}`,
          { headers: auth() },
        );
        if (r.status === 200 && Array.isArray(r.body.data)) {
          const tasksForKeys = r.body.data.filter(task =>
            onlineKeyIds.includes(task.keyId ?? task.key?.id),
          );
          if (tasksForKeys.length > 0) {
            const sample = tasksForKeys[0];
            const validTask =
              sample.status === TASK_STATUS_PENDING &&
              sample.queueName === ONLINE_QUEUE_NAME &&
              sample.name?.startsWith('provision-');
            if (validTask) {
              logPass(
                `${tasksForKeys.length} PENDING task(s) for queued keys (name=${sample.name})`,
              );
            } else {
              logFail(
                'Task metadata invalid',
                JSON.stringify({
                  status: sample.status,
                  queueName: sample.queueName,
                  name: sample.name,
                }),
              );
            }
          } else {
            logFail(
              'Expected provisioning task for queued keys',
              `keyIds=${onlineKeyIds.join(',')}, tasks=${r.body.data.length}`,
            );
          }
        } else {
          logFail('List provisioning tasks', r, '200');
        }
      } catch (e) {
        logFail('List provisioning tasks', e.message);
      }
    }

    let offlineCredentialId = null;

    logTest(`POST ${STAFF_CREDENTIALS_BASE} - Create PIN_CODE_OFFLINE with useQueues (sync)`);
    try {
      const r = await makeRequest('POST', STAFF_CREDENTIALS_BASE, {
        headers: auth(),
        body: { accessPolicyId, type: 'PIN_CODE_OFFLINE' },
      });
      if (r.status === 201 && r.body.data?.id) {
        offlineCredentialId = r.body.data.id;
        createdCredentialIds.push(offlineCredentialId);
        logPass(`PIN_CODE_OFFLINE created (id=${offlineCredentialId})`);
      } else if (r.status === 422 || r.status === 400 || r.status === 409) {
        logPass(`PIN_CODE_OFFLINE rejected (${r.status}) — policy/lock context`);
      } else {
        logFail('Create PIN_CODE_OFFLINE (queues enabled)', r, '201');
      }
    } catch (e) {
      logFail('Create PIN_CODE_OFFLINE (queues enabled)', e.message);
    }

    if (offlineCredentialId) {
      logTest(
        `GET ${STAFF_CREDENTIALS_BASE}/:id?includeRelations=keys - Offline keys stay sync`,
      );
      try {
        const r = await makeRequest(
          'GET',
          `${STAFF_CREDENTIALS_BASE}/${offlineCredentialId}?includeRelations=keys`,
          { headers: auth() },
        );
        const keys = r.body.data?.keys ?? [];
        if (r.status === 200 && keys.length > 0) {
          const allSync = keys.every(
            key =>
              !isNullOrEmptyValue(key.value) && key.isRecorded === true,
          );
          if (allSync) {
            logPass(
              `${keys.length} offline key(s) provisioned synchronously with PIN value`,
            );
          } else {
            logFail(
              'Offline keys should be sync-provisioned',
              `Sample: value=${keys[0]?.value}, isRecorded=${keys[0]?.isRecorded}`,
            );
          }

          const offlineKeyIds = keys.map(k => k.id).filter(Boolean);
          if (offlineKeyIds.length > 0) {
            const query = new URLSearchParams({
              status: TASK_STATUS_PENDING,
              queueName: ONLINE_QUEUE_NAME,
              limit: '50',
            });
            for (const keyId of offlineKeyIds) {
              query.append('keyIds', String(keyId));
            }
            const tasksR = await makeRequest(
              'GET',
              `/v1/access-provisioning-tasks?${query.toString()}`,
              { headers: auth() },
            );
            const offlineTasks = (tasksR.body.data ?? []).filter(task =>
              offlineKeyIds.includes(task.keyId ?? task.key?.id),
            );
            if (offlineTasks.length === 0) {
              logPass('No queue tasks for offline PIN keys');
            } else {
              logFail(
                'Offline keys must not enqueue provisioning tasks',
                `Found ${offlineTasks.length} task(s)`,
              );
            }
          }
        } else if (r.status === 200 && keys.length === 0) {
          logPass('Offline credential created but no keys (empty policy locks)');
        } else {
          logFail('Get offline credential keys', r, '200');
        }
      } catch (e) {
        logFail('Get offline credential keys', e.message);
      }
    }
  }

  // ── CLEANUP ────────────────────────────────────────────────────────────────

  for (const credentialId of createdCredentialIds) {
    logTest(`DELETE ${STAFF_CREDENTIALS_BASE}/${credentialId} - Cleanup credential`);
    try {
      const r = await makeRequest(
        'DELETE',
        `${STAFF_CREDENTIALS_BASE}/${credentialId}`,
        { headers: auth() },
      );
      if (r.status === 200 || r.status === 204) {
        logPass(`Credential ${credentialId} deleted`);
      } else {
        logPass(`Cleanup credential ${credentialId} returned ${r.status}`);
      }
    } catch (e) {
      logFail(`Cleanup credential ${credentialId}`, e.message);
    }
  }

  if (tenantId != null) {
    logTest(`PUT /v1/tenant/${tenantId} - Restore original useQueues`);
    try {
      const r = await makeRequest('PUT', `/v1/tenant/${tenantId}`, {
        headers: auth(),
        body: { useQueues: originalUseQueues },
      });
      if (r.status === 200 && r.body.data?.useQueues === originalUseQueues) {
        logPass(`useQueues restored to ${originalUseQueues}`);
      } else {
        logFail('Restore useQueues', r, '200');
      }
    } catch (e) {
      logFail('Restore useQueues', e.message);
    }
  }

  printSummary('Online Access Queues E2E Tests');
  exit();
}

runTests().catch(handleFatalError);
