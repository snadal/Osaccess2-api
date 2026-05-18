/**
 * Staff Management Roles E2E Tests
 * /v1/extensions/staff/roles — CRUD, rights (RBAC), validations, cleanup.
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');
const { createEntityRegistry } = require('./helpers/e2e-cleanup');
const {
  E2E_MINIMAL_ROLE_RIGHTS,
  E2E_UPDATE_ROLE_RIGHTS,
} = require('./fixtures/e2e-role-rights');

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

const BASE = '/v1/extensions/staff/roles';
const ts = Date.now();

function authHeaders(token) {
  return {
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${token}`,
  };
}

function findRoleByName(roles, name) {
  return (roles || []).find(
    (r) => (r.name || '').toLowerCase() === String(name).toLowerCase(),
  );
}

async function runTests() {
  printHeader('Staff Management Roles E2E Tests');

  let adminToken = null;
  let primaryRoleId = null;
  let duplicateBaseRoleId = null;
  const registry = createEntityRegistry({ makeRequest, authHeaders });

  try {
    logTest('POST /v1/extensions/iam/auth/login - Admin Login');
    try {
      const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
      });
      if (response.status === 200 && response.body.accessToken) {
        adminToken = response.body.accessToken;
        logPass('Admin login successful');
      } else {
        logFail('Admin login', `Status: ${response.status}`);
        return;
      }
    } catch (error) {
      logFail('Admin login', error.message);
      return;
    }

    const primaryName = `StaffRole_${ts}`;

    logTest(`POST ${BASE} - Create with rights`);
    try {
      const response = await makeRequest('POST', BASE, {
        headers: authHeaders(adminToken),
        body: { name: primaryName, rights: E2E_MINIMAL_ROLE_RIGHTS },
      });
      if (response.status === 201 && response.body.data?.id) {
        primaryRoleId = response.body.data.id;
        registry.trackRole(primaryRoleId);
        const rights = response.body.data.rights || [];
        const hasRights = E2E_MINIMAL_ROLE_RIGHTS.every((r) => rights.includes(r));
        if (hasRights) {
          logPass(`Role created (id=${primaryRoleId}) with expected rights`);
        } else {
          logFail('Create role rights', `Expected ${E2E_MINIMAL_ROLE_RIGHTS.join(', ')}`);
        }
      } else {
        logFail('Create role', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create role', error.message);
    }

    logTest(`GET ${BASE} - List`);
    try {
      const response = await makeRequest('GET', BASE, {
        headers: authHeaders(adminToken),
      });
      if (response.status === 200 && Array.isArray(response.body.data)) {
        logPass(`List retrieved (${response.body.data.length} roles)`);
      } else {
        logFail('List roles', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List roles', error.message);
    }

    if (primaryRoleId) {
      logTest(`GET ${BASE}/:id - Get by ID`);
      try {
        const response = await makeRequest('GET', `${BASE}/${primaryRoleId}`, {
          headers: authHeaders(adminToken),
        });
        if (response.status === 200 && response.body.data?.id === primaryRoleId) {
          logPass('Role retrieved');
        } else {
          logFail('Get role', `Expected 200, received ${response.status}`);
        }
      } catch (error) {
        logFail('Get role', error.message);
      }

      logTest(`PUT ${BASE}/:id - Update name`);
      try {
        const response = await makeRequest('PUT', `${BASE}/${primaryRoleId}`, {
          headers: authHeaders(adminToken),
          body: { name: `StaffRole_Updated_${ts}` },
        });
        if (response.status === 200) {
          logPass('Name updated');
        } else {
          logFail('Update name', `Expected 200, received ${response.status}`);
        }
      } catch (error) {
        logFail('Update name', error.message);
      }

      logTest(`PUT ${BASE}/:id - Update rights`);
      try {
        const response = await makeRequest('PUT', `${BASE}/${primaryRoleId}`, {
          headers: authHeaders(adminToken),
          body: { rights: E2E_UPDATE_ROLE_RIGHTS },
        });
        if (response.status === 200) {
          const getRes = await makeRequest('GET', `${BASE}/${primaryRoleId}`, {
            headers: authHeaders(adminToken),
          });
          const roleRights = getRes.body.data?.rights || [];
          const ok = E2E_UPDATE_ROLE_RIGHTS.every((r) => roleRights.includes(r));
          if (ok) {
            logPass('Rights updated and persisted');
          } else {
            logFail('Update rights verify', `Got: ${roleRights.join(', ')}`);
          }
        } else {
          logFail('Update rights', `Expected 200, received ${response.status}`);
        }
      } catch (error) {
        logFail('Update rights', error.message);
      }
    }

    const dupName = `StaffRole_Dup_${ts}`;
    logTest(`POST ${BASE} - Create base for duplicate-name test`);
    try {
      const response = await makeRequest('POST', BASE, {
        headers: authHeaders(adminToken),
        body: { name: dupName, rights: E2E_MINIMAL_ROLE_RIGHTS },
      });
      if (response.status === 201 && response.body.data?.id) {
        duplicateBaseRoleId = response.body.data.id;
        registry.trackRole(duplicateBaseRoleId);
        logPass(`Base role for duplicate test (id=${duplicateBaseRoleId})`);
      } else {
        logFail('Create duplicate base', `Expected 201, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create duplicate base', error.message);
    }

    if (duplicateBaseRoleId) {
      logTest(`POST ${BASE} - Duplicate name (409/400)`);
      try {
        const response = await makeRequest('POST', BASE, {
          headers: authHeaders(adminToken),
          body: { name: dupName, rights: E2E_MINIMAL_ROLE_RIGHTS },
        });
        if (response.status === 409 || response.status === 400) {
          logPass(`Duplicate name rejected (${response.status})`);
        } else {
          logFail('Duplicate name', `Expected 409/400, received ${response.status}`);
          if (response.status === 201 && response.body.data?.id) {
            registry.trackRole(response.body.data.id);
          }
        }
      } catch (error) {
        logFail('Duplicate name', error.message);
      }
    }

    logTest(`POST ${BASE} - Missing name (400)`);
    try {
      const response = await makeRequest('POST', BASE, {
        headers: authHeaders(adminToken),
        body: { rights: E2E_MINIMAL_ROLE_RIGHTS },
      });
      if (response.status === 400) {
        logPass('Fails when name is missing');
      } else {
        logFail('Create without name', `Expected 400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create without name', error.message);
    }

    logTest(`POST ${BASE} - Missing rights (400)`);
    try {
      const response = await makeRequest('POST', BASE, {
        headers: authHeaders(adminToken),
        body: { name: `StaffRole_NoRights_${ts}` },
      });
      if (response.status === 400) {
        logPass('Fails when rights are missing');
      } else {
        logFail('Create without rights', `Expected 400, received ${response.status}`);
        if (response.status === 201 && response.body.data?.id) {
          registry.trackRole(response.body.data.id);
        }
      }
    } catch (error) {
      logFail('Create without rights', error.message);
    }

    logTest(`POST ${BASE} - Invalid rights (400)`);
    try {
      const response = await makeRequest('POST', BASE, {
        headers: authHeaders(adminToken),
        body: {
          name: `StaffRole_BadRights_${ts}`,
          rights: ['not.a.valid.right.key'],
        },
      });
      if (response.status === 400) {
        logPass('Fails with invalid rights');
      } else {
        logFail('Create invalid rights', `Expected 400, received ${response.status}`);
        if (response.status === 201 && response.body.data?.id) {
          registry.trackRole(response.body.data.id);
        }
      }
    } catch (error) {
      logFail('Create invalid rights', error.message);
    }

    logTest(`GET ${BASE}/999999 - Not Found (404)`);
    try {
      const response = await makeRequest('GET', `${BASE}/999999`, {
        headers: authHeaders(adminToken),
      });
      if (response.status === 404) {
        logPass('Returns 404 for non-existent role');
      } else {
        logFail('Get non-existent', `Expected 404, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get non-existent', error.message);
    }

    logTest(`PUT ${BASE}/999999 - Not Found (404/400)`);
    try {
      const response = await makeRequest('PUT', `${BASE}/999999`, {
        headers: authHeaders(adminToken),
        body: { name: 'NotFound' },
      });
      if (response.status === 404 || response.status === 400) {
        logPass(`Returns ${response.status} for non-existent update`);
      } else {
        logFail('Update non-existent', `Expected 404/400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update non-existent', error.message);
    }

    logTest(`DELETE ${BASE}/999999 - Not Found (404/400)`);
    try {
      const response = await makeRequest('DELETE', `${BASE}/999999`, {
        headers: authHeaders(adminToken),
      });
      if (response.status === 404 || response.status === 400) {
        logPass(`Returns ${response.status} for non-existent delete`);
      } else {
        logFail('Delete non-existent', `Expected 404/400, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete non-existent', error.message);
    }

    logTest(`GET ${BASE}?fields=invalid-field - Invalid fields (400)`);
    try {
      const r = await makeRequest('GET', `${BASE}?fields=invalid-field`, {
        headers: authHeaders(adminToken),
      });
      if (r.status === 400) {
        logPass('400 for invalid fields value');
      } else {
        logFail('Invalid fields value', `Expected 400, got ${r.status}`);
      }
    } catch (e) {
      logFail('Invalid fields value', e.message);
    }

    logTest('DELETE root role forbidden (403)');
    try {
      const listRes = await makeRequest('GET', BASE, {
        headers: authHeaders(adminToken),
      });
      const rootRole = findRoleByName(listRes.body.data, 'Root');
      if (!rootRole?.id) {
        logFail('Root role protection', 'Root role not found');
      } else {
        const delRes = await makeRequest('DELETE', `${BASE}/${rootRole.id}`, {
          headers: authHeaders(adminToken),
        });
        if (delRes.status === 403) {
          logPass('Delete root role forbidden');
        } else {
          logFail('Delete root role', `Expected 403, got ${delRes.status}`);
        }
      }
    } catch (error) {
      logFail('Root role protection', error.message);
    }

    logTest('PUT admin role forbidden (403)');
    try {
      const listRes = await makeRequest('GET', BASE, {
        headers: authHeaders(adminToken),
      });
      const adminRole = findRoleByName(listRes.body.data, 'Admin');
      if (!adminRole?.id) {
        logFail('Admin role protection', 'Admin role not found');
      } else {
        const putRes = await makeRequest('PUT', `${BASE}/${adminRole.id}`, {
          headers: authHeaders(adminToken),
          body: { rights: E2E_MINIMAL_ROLE_RIGHTS },
        });
        if (putRes.status === 403) {
          logPass('Update admin role forbidden');
        } else {
          logFail('Update admin role', `Expected 403, got ${putRes.status}`);
        }
      }
    } catch (error) {
      logFail('Admin role protection', error.message);
    }

    logTest(`POST ${BASE} - Without token (401)`);
    try {
      const response = await makeRequest('POST', BASE, {
        headers: { 'x-tenant-id': TENANT_ID },
        body: { name: 'Unauth', rights: E2E_MINIMAL_ROLE_RIGHTS },
      });
      if (response.status === 401) {
        logPass('Returns 401 without token');
      } else {
        logFail('Create without token', `Expected 401, received ${response.status}`);
      }
    } catch (error) {
      logFail('Create without token', error.message);
    }

    if (primaryRoleId) {
      logTest(`DELETE ${BASE}/:id - Delete smoke (then untrack for final cleanup)`);
      try {
        const disposableName = `StaffRole_Dispose_${ts}`;
        const createRes = await makeRequest('POST', BASE, {
          headers: authHeaders(adminToken),
          body: { name: disposableName, rights: E2E_MINIMAL_ROLE_RIGHTS },
        });
        if (createRes.status === 201 && createRes.body.data?.id) {
          const disposeId = createRes.body.data.id;
          const delRes = await makeRequest('DELETE', `${BASE}/${disposeId}`, {
            headers: authHeaders(adminToken),
          });
          if (delRes.status === 200 || delRes.status === 204) {
            logPass('Delete returns success for custom role');
            const getRes = await makeRequest('GET', `${BASE}/${disposeId}`, {
              headers: authHeaders(adminToken),
            });
            if (getRes.status === 404) {
              logPass('Deleted role returns 404 on GET');
            } else {
              logFail('Get after delete', `Expected 404, got ${getRes.status}`);
              registry.trackRole(disposeId);
            }
          } else {
            logFail('Delete smoke', `Expected 200/204, got ${delRes.status}`);
            registry.trackRole(disposeId);
          }
        } else {
          logFail('Delete smoke setup', `Create failed: ${createRes.status}`);
        }
      } catch (error) {
        logFail('Delete smoke', error.message);
      }
    }
  } finally {
    if (adminToken) {
      logTest('Cleanup — delete all roles created in this suite');
      try {
        await registry.cleanup(adminToken);
        logPass('Tracked roles removed');
      } catch (error) {
        logFail('Cleanup', error.message);
      }
    }

    printSummary('Staff Management Roles E2E Tests');
    exit();
  }
}

runTests().catch(handleFatalError);
