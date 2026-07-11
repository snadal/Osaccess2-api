/**
 * RBAC E2E: privileged bypass (Root/Admin), operator list+create only, root immutability.
 */

const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');
const { createEntityRegistry } = require('./helpers/e2e-cleanup');
const { ensureActiveBuildingCapacity: freeBuildingSlot } = require('./helpers/e2e-buildings');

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

/** Mirrors API OPERATOR_PRESET_RIGHTS (list + create + dashboard.view). */
const OPERATOR_LIKE_RIGHTS = [
  'dashboard.view',
  'staff.users.list',
  'staff.users.create',
  'staff.roles.list',
  'staff.accessProfiles.list',
  'staff.accessSchedulers.list',
  'hotel.checkin.list',
  'hotel.checkin.create',
  'hotel.reservations.list',
  'facilities.infrastructure.list',
  'facilities.devices.list',
  'facilities.lockSlots.list',
  'audit.openings.list',
];

const VIEWER_RIGHTS = ['dashboard.view', 'staff.users.list'];
const STAFF_USERS_WILDCARD = ['staff.users.*'];
const GUEST_LIKE_RIGHTS = [
  'dashboard.view',
  'staff.users.list',
  'staff.accessProfiles.list',
  'hotel.checkin.list',
  'hotel.reservations.list',
  'audit.openings.list',
];

async function login(email, password) {
  const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
    headers: { 'x-tenant-id': TENANT_ID },
    body: { email, password },
  });
  if (response.status !== 200 || !response.body.accessToken) {
    return null;
  }
  return response.body.accessToken;
}

function authHeaders(token) {
  return {
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${token}`,
  };
}

function isForbidden(response) {
  return response.status === 403;
}

function forbiddenMessage(response) {
  return (
    response.body?.detail ||
    response.body?.message ||
    JSON.stringify(response.body)
  );
}

function findRoleByName(roles, name) {
  return (roles || []).find(
    r => (r.name || '').toLowerCase() === String(name).toLowerCase(),
  );
}

async function listRoles(token) {
  const res = await makeRequest('GET', '/v1/extensions/staff/roles', {
    headers: authHeaders(token),
  });
  return res.status === 200 ? res.body.data || [] : [];
}

async function listUsers(token, includeRelations = false) {
  const query = includeRelations ? '?includeRelations=role' : '';
  const res = await makeRequest('GET', `/v1/extensions/staff/users${query}`, {
    headers: authHeaders(token),
  });
  return res.status === 200 ? res.body.data || [] : [];
}

async function findRootUser(token) {
  const usersWithRole = await listUsers(token, true);
  let rootUser = usersWithRole.find(
    u => (u.role?.name || '').toLowerCase() === 'root',
  );

  if (!rootUser?.id) {
    const users = await listUsers(token);
    const candidate = users.find(
      u => (u.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase(),
    );
    if (candidate?.id) {
      const detail = await makeRequest(
        'GET',
        `/v1/extensions/staff/users/${candidate.id}?includeRelations=role`,
        { headers: authHeaders(token) },
      );
      if (detail.status === 200 && detail.body.data) {
        rootUser = detail.body.data;
      }
    }
  }

  return rootUser;
}

async function runTests() {
  printHeader('RBAC Rights E2E Tests');

  let rootToken = null;
  let viewerRoleId = null;
  let operatorRoleId = null;
  let viewerUserId = null;
  let operatorUserId = null;
  let victimUserId = null;
  let adminBypassUserId = null;
  let staffUsersWildcardRoleId = null;
  let staffUsersWildcardUserId = null;
  let guestRoleId = null;
  let guestUserId = null;
  const ts = Date.now();
  const viewerEmail = `rbac-viewer-${ts}@example.com`;
  const operatorEmail = `rbac-operator-${ts}@example.com`;
  const viewerPassword = 'RbacViewer123!';
  const operatorPassword = 'RbacOperator123!';
  const adminBypassEmail = `rbac-admin-bypass-${ts}@example.com`;
  const adminBypassPassword = 'RbacAdminBypass123!';
  const staffWildcardEmail = `rbac-staff-wildcard-${ts}@example.com`;
  const staffWildcardPassword = 'RbacStaffWildcard123!';
  const guestEmail = `rbac-guest-${ts}@example.com`;
  const guestPassword = 'RbacGuest123!';
  const registry = createEntityRegistry({ makeRequest, authHeaders });

  try {
  logTest('Root login');
  rootToken = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  if (rootToken) {
    logPass('Root/admin login successful');
  } else {
    logFail('Root login', 'Could not obtain access token');
    return;
  }

  logTest('Root can create staff user (privileged bypass)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/users', {
      headers: authHeaders(rootToken),
      body: {
        name: `RbacVictim_${ts}`,
        email: `rbac-victim-${ts}@example.com`,
        password: 'RbacVictim123!',
        hasOSAccessAccount: true,
      },
    });
    if (response.status === 201 && response.body.data?.id) {
      victimUserId = response.body.data.id;
      registry.trackUser(victimUserId);
      logPass(`Root created user (id=${victimUserId})`);
    } else {
      logFail(
        'Root create user',
        `Expected 201, got ${response.status}: ${forbiddenMessage(response)}`,
      );
    }
  } catch (error) {
    logFail('Root create user', error.message);
  }

  logTest('Root role cannot be deleted (403)');
  try {
    const listRes = await makeRequest('GET', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
    });
    const rootRole = (listRes.body.data || []).find(
      r => (r.name || '').toLowerCase() === 'root',
    );
    if (!rootRole?.id) {
      logFail('Find root role', 'Root role not found in list');
    } else {
      const delRes = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/roles/${rootRole.id}`,
        { headers: authHeaders(rootToken) },
      );
      if (isForbidden(delRes) && String(forbiddenMessage(delRes)).includes('root')) {
        logPass('Delete root role forbidden');
      } else {
        logFail(
          'Delete root role',
          `Expected 403, got ${delRes.status}: ${forbiddenMessage(delRes)}`,
        );
      }
    }
  } catch (error) {
    logFail('Delete root role', error.message);
  }

  logTest('Create viewer role (list only)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
      body: {
        name: `E2E_RbacViewer_${ts}`,
        rights: VIEWER_RIGHTS,
      },
    });
    if (response.status === 201 && response.body.data?.id) {
      viewerRoleId = response.body.data.id;
      registry.trackRole(viewerRoleId);
      logPass(`Viewer role created (id=${viewerRoleId})`);
    } else {
      logFail('Create viewer role', `Status ${response.status}`);
    }
  } catch (error) {
    logFail('Create viewer role', error.message);
  }

  logTest('Create operator-like role (list + create, no update/delete)');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
      body: {
        name: `E2E_RbacOperator_${ts}`,
        rights: OPERATOR_LIKE_RIGHTS,
      },
    });
    if (response.status === 201 && response.body.data?.id) {
      operatorRoleId = response.body.data.id;
      registry.trackRole(operatorRoleId);
      logPass(`Operator role created (id=${operatorRoleId})`);
    } else {
      logFail('Create operator role', `Status ${response.status}`);
    }
  } catch (error) {
    logFail('Create operator role', error.message);
  }

  if (viewerRoleId) {
    logTest('Create viewer user and assign role');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `RbacViewer_${ts}`,
          email: viewerEmail,
          password: viewerPassword,
          roleId: viewerRoleId,
          hasOSAccessAccount: true,
        },
      });
      if (response.status === 201 && response.body.data?.id) {
        viewerUserId = response.body.data.id;
        registry.trackUser(viewerUserId);
        logPass(`Viewer user created (id=${viewerUserId})`);
      } else {
        logFail('Create viewer user', `Status ${response.status}`);
      }
    } catch (error) {
      logFail('Create viewer user', error.message);
    }
  }

  if (operatorRoleId) {
    logTest('Create operator user and assign role');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `RbacOperator_${ts}`,
          email: operatorEmail,
          password: operatorPassword,
          roleId: operatorRoleId,
          hasOSAccessAccount: true,
        },
      });
      if (response.status === 201 && response.body.data?.id) {
        operatorUserId = response.body.data.id;
        registry.trackUser(operatorUserId);
        logPass(`Operator user created (id=${operatorUserId})`);
      } else {
        logFail('Create operator user', `Status ${response.status}`);
      }
    } catch (error) {
      logFail('Create operator user', error.message);
    }
  }

  const viewerToken = await login(viewerEmail, viewerPassword);
  if (viewerToken) {
    logTest('Viewer: list staff users allowed');
    try {
      const response = await makeRequest('GET', '/v1/extensions/staff/users', {
        headers: authHeaders(viewerToken),
      });
      if (response.status === 200) {
        logPass('Viewer can list users');
      } else {
        logFail('Viewer list', `Expected 200, got ${response.status}`);
      }
    } catch (error) {
      logFail('Viewer list', error.message);
    }

    logTest('Viewer: create staff user forbidden');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(viewerToken),
        body: {
          name: 'ShouldFail',
          email: `rbac-deny-${ts}@example.com`,
          password: 'TestPassword123!',
        },
      });
      if (isForbidden(response)) {
        logPass(`Create denied (403): ${forbiddenMessage(response)}`);
      } else {
        logFail(
          'Viewer create denied',
          `Expected 403, got ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Viewer create denied', error.message);
    }
  } else if (viewerUserId) {
    logFail('Viewer login', 'Could not login as viewer user');
  }

  const operatorToken = await login(operatorEmail, operatorPassword);
  if (operatorToken && victimUserId) {
    logTest('Operator: create staff user allowed');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(operatorToken),
        body: {
          name: `RbacOpCreate_${ts}`,
          email: `rbac-op-create-${ts}@example.com`,
          password: 'TestPassword123!',
          hasOSAccessAccount: true,
        },
      });
      if (response.status === 201) {
        logPass('Operator can create user');
        const createdId = response.body.data?.id;
        if (createdId) {
          registry.trackUser(createdId);
        }
      } else {
        logFail(
          'Operator create',
          `Expected 201, got ${response.status}: ${forbiddenMessage(response)}`,
        );
      }
    } catch (error) {
      logFail('Operator create', error.message);
    }

    logTest('Operator: update staff user forbidden');
    try {
      const response = await makeRequest(
        'PUT',
        `/v1/extensions/staff/users/${victimUserId}`,
        {
          headers: authHeaders(operatorToken),
          body: { name: 'DeniedUpdate' },
        },
      );
      if (isForbidden(response)) {
        logPass(`Update denied (403): ${forbiddenMessage(response)}`);
      } else {
        logFail(
          'Operator update denied',
          `Expected 403, got ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Operator update denied', error.message);
    }

    logTest('Operator: delete staff user forbidden');
    try {
      const response = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/users/${victimUserId}`,
        { headers: authHeaders(operatorToken) },
      );
      if (isForbidden(response)) {
        logPass(`Delete denied (403): ${forbiddenMessage(response)}`);
      } else {
        logFail(
          'Operator delete denied',
          `Expected 403, got ${response.status}`,
        );
      }
    } catch (error) {
      logFail('Operator delete denied', error.message);
    }
  } else if (operatorUserId) {
    logFail('Operator login', 'Could not login as operator user');
  }

  logTest('Unauthenticated POST staff/users returns 401');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/users', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { name: 'NoAuth', email: `noauth-${ts}@example.com` },
    });
    if (response.status === 401) {
      logPass('401 without bearer token');
    } else {
      logFail('Unauthenticated create', `Expected 401, got ${response.status}`);
    }
  } catch (error) {
    logFail('Unauthenticated create', error.message);
  }

  logTest('Invalid bearer token returns 401');
  try {
    const response = await makeRequest('POST', '/v1/extensions/staff/users', {
      headers: {
        'x-tenant-id': TENANT_ID,
        Authorization: 'Bearer invalid.token.value',
      },
      body: { name: 'BadToken', email: `badtoken-${ts}@example.com` },
    });
    if (response.status === 401) {
      logPass('401 with invalid JWT');
    } else {
      logFail('Invalid token', `Expected 401, got ${response.status}`);
    }
  } catch (error) {
    logFail('Invalid token', error.message);
  }

  logTest('Login with unknown tenant rejected');
  try {
    const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
      headers: { 'x-tenant-id': `nonexistent-tenant-${ts}` },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403 ||
      response.status === 404 ||
      response.status === 503
    ) {
      logPass(`Login with unknown tenant rejected (${response.status})`);
    } else if (response.status === 200) {
      logFail('Login unknown tenant', 'Expected rejection, got 200');
    } else {
      logFail('Login unknown tenant', `Unexpected status ${response.status}`);
    }
  } catch (error) {
    logFail('Login unknown tenant', error.message);
  }

  logTest('Root role cannot be updated (403)');
  try {
    const listRes = await makeRequest('GET', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
    });
    const rootRole = (listRes.body.data || []).find(
      r => (r.name || '').toLowerCase() === 'root',
    );
    if (rootRole?.id) {
      const updRes = await makeRequest(
        'PUT',
        `/v1/extensions/staff/roles/${rootRole.id}`,
        {
          headers: authHeaders(rootToken),
          body: { name: 'RootRenamed', rights: ['*'] },
        },
      );
      if (isForbidden(updRes) && String(forbiddenMessage(updRes)).includes('root')) {
        logPass('Update root role forbidden');
      } else {
        logFail(
          'Update root role',
          `Expected 403, got ${updRes.status}: ${forbiddenMessage(updRes)}`,
        );
      }
    } else {
      logFail('Update root role', 'Root role not found');
    }
  } catch (error) {
    logFail('Update root role', error.message);
  }

  logTest('Admin role cannot be updated or deleted (403)');
  try {
    const roles = await listRoles(rootToken);
    const adminRole = findRoleByName(roles, 'Admin');
    if (!adminRole?.id) {
      logFail('Admin role protection', 'Admin role not found');
    } else {
      const updRes = await makeRequest(
        'PUT',
        `/v1/extensions/staff/roles/${adminRole.id}`,
        {
          headers: authHeaders(rootToken),
          body: { name: 'AdminRenamed', rights: ['staff.users.list'] },
        },
      );
      const delRes = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/roles/${adminRole.id}`,
        { headers: authHeaders(rootToken) },
      );
      if (
        isForbidden(updRes) &&
        String(forbiddenMessage(updRes)).includes('admin') &&
        isForbidden(delRes) &&
        String(forbiddenMessage(delRes)).includes('admin')
      ) {
        logPass('Admin role update and delete forbidden');
      } else {
        logFail(
          'Admin role protection',
          `update=${updRes.status} delete=${delRes.status}`,
        );
      }
    }
  } catch (error) {
    logFail('Admin role protection', error.message);
  }

  logTest('Root user cannot be deleted (403)');
  try {
    const rootUser = await findRootUser(rootToken);
    if (rootUser?.id) {
      const delRes = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/users/${rootUser.id}`,
        { headers: authHeaders(rootToken) },
      );
      if (isForbidden(delRes) && String(forbiddenMessage(delRes)).includes('root')) {
        logPass('Delete root user forbidden');
      } else {
        logFail(
          'Delete root user',
          `Expected 403, got ${delRes.status}: ${forbiddenMessage(delRes)}`,
        );
      }
    } else {
      logFail(
        'Delete root user',
        `Root role user not found (checked role name, not only ${ADMIN_EMAIL})`,
      );
    }
  } catch (error) {
    logFail('Delete root user', error.message);
  }

  logTest('Root user cannot be updated (403)');
  try {
    const rootUser = await findRootUser(rootToken);
    if (rootUser?.id) {
      const updRes = await makeRequest(
        'PUT',
        `/v1/extensions/staff/users/${rootUser.id}`,
        {
          headers: authHeaders(rootToken),
          body: { name: 'RootRenamed' },
        },
      );
      if (isForbidden(updRes) && String(forbiddenMessage(updRes)).includes('root')) {
        logPass('Update root user forbidden');
      } else {
        logFail(
          'Update root user',
          `Expected 403, got ${updRes.status}: ${forbiddenMessage(updRes)}`,
        );
      }
    } else {
      logFail('Update root user', 'Root user not found');
    }
  } catch (error) {
    logFail('Update root user', error.message);
  }

  logTest('Admin role user bypasses empty rights (privileged)');
  try {
    const roles = await listRoles(rootToken);
    const adminRole = findRoleByName(roles, 'Admin');
    if (!adminRole?.id) {
      logFail('Admin bypass', 'Admin role not found in seed');
    } else {
      const createRes = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `AdminBypass_${ts}`,
          email: adminBypassEmail,
          password: adminBypassPassword,
          roleId: adminRole.id,
          hasOSAccessAccount: true,
        },
      });
      if (createRes.status === 201 && createRes.body.data?.id) {
        adminBypassUserId = createRes.body.data.id;
        registry.trackAdminUser(adminBypassUserId);
        const adminToken = await login(adminBypassEmail, adminBypassPassword);
        if (adminToken) {
          const postRes = await makeRequest('POST', '/v1/extensions/staff/users', {
            headers: authHeaders(adminToken),
            body: {
              name: `AdminBypassChild_${ts}`,
              email: `admin-child-${ts}@example.com`,
              password: 'TestPassword123!',
              hasOSAccessAccount: true,
            },
          });
          if (postRes.status === 201) {
            logPass('Admin role bypasses @RequireRights on create');
            const childId = postRes.body.data?.id;
            if (childId) {
              registry.trackUser(childId);
            }
          } else if (isForbidden(postRes)) {
            logFail(
              'Admin bypass',
              `403: ${forbiddenMessage(postRes)}`,
            );
          } else {
            logFail('Admin bypass', `Status ${postRes.status}`);
          }
        } else {
          logFail('Admin bypass', 'Could not login as admin role user');
        }
      } else {
        logFail('Admin bypass setup', `Create user status ${createRes.status}`);
      }
    }
  } catch (error) {
    logFail('Admin bypass', error.message);
  }

  logTest('Admin role user cannot be deleted (403)');
  try {
    if (!adminBypassUserId) {
      logFail('Delete admin user', 'No admin bypass user created');
    } else {
      const delRes = await makeRequest(
        'DELETE',
        `/v1/extensions/staff/users/${adminBypassUserId}`,
        { headers: authHeaders(rootToken) },
      );
      if (isForbidden(delRes) && String(forbiddenMessage(delRes)).includes('admin')) {
        logPass('Delete admin user forbidden');
      } else {
        logFail(
          'Delete admin user',
          `Expected 403, got ${delRes.status}: ${forbiddenMessage(delRes)}`,
        );
      }
    }
  } catch (error) {
    logFail('Delete admin user', error.message);
  }

  if (viewerToken) {
    logTest('Viewer: cannot create staff roles (403)');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/roles', {
        headers: authHeaders(viewerToken),
        body: {
          name: `DeniedRole_${ts}`,
          rights: ['staff.users.list'],
        },
      });
      if (isForbidden(response)) {
        logPass('Viewer cannot create roles');
      } else {
        logFail('Viewer create role', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Viewer create role', error.message);
    }

    logTest('Viewer: cannot delete staff roles (403)');
    try {
      if (viewerRoleId) {
        const response = await makeRequest(
          'DELETE',
          `/v1/extensions/staff/roles/${viewerRoleId}`,
          { headers: authHeaders(viewerToken) },
        );
        if (isForbidden(response)) {
          logPass('Viewer cannot delete roles');
        } else {
          logFail('Viewer delete role', `Expected 403, got ${response.status}`);
        }
      } else {
        logFail('Viewer delete role', 'No viewer role id');
      }
    } catch (error) {
      logFail('Viewer delete role', error.message);
    }

    logTest('Viewer: cannot update staff users (403)');
    try {
      if (victimUserId) {
        const response = await makeRequest(
          'PUT',
          `/v1/extensions/staff/users/${victimUserId}`,
          {
            headers: authHeaders(viewerToken),
            body: { name: 'Hacked' },
          },
        );
        if (isForbidden(response)) {
          logPass('Viewer cannot update users');
        } else {
          logFail('Viewer update user', `Expected 403, got ${response.status}`);
        }
      }
    } catch (error) {
      logFail('Viewer update user', error.message);
    }
  }

  if (operatorToken) {
    logTest('Operator: cannot create staff roles (403)');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/roles', {
        headers: authHeaders(operatorToken),
        body: {
          name: `OpDeniedRole_${ts}`,
          rights: OPERATOR_LIKE_RIGHTS,
        },
      });
      if (isForbidden(response)) {
        logPass('Operator cannot create roles');
      } else {
        logFail('Operator create role', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Operator create role', error.message);
    }

    logTest('Operator: cannot delete staff roles (403)');
    try {
      if (operatorRoleId) {
        const response = await makeRequest(
          'DELETE',
          `/v1/extensions/staff/roles/${operatorRoleId}`,
          { headers: authHeaders(operatorToken) },
        );
        if (isForbidden(response)) {
          logPass('Operator cannot delete roles');
        } else {
          logFail('Operator delete role', `Expected 403, got ${response.status}`);
        }
      }
    } catch (error) {
      logFail('Operator delete role', error.message);
    }

    logTest('Operator: GET access profiles allowed (list right)');
    try {
      const response = await makeRequest('GET', '/v1/extensions/staff/access-profiles', {
        headers: authHeaders(operatorToken),
      });
      if (response.status === 200) {
        logPass('Operator can list access profiles');
      } else if (isForbidden(response)) {
        logFail('Operator list profiles', forbiddenMessage(response));
      } else {
        logFail('Operator list profiles', `Status ${response.status}`);
      }
    } catch (error) {
      logFail('Operator list profiles', error.message);
    }

    logTest('Operator: POST access profile forbidden (403)');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
        headers: authHeaders(operatorToken),
        body: { name: `RbacOpProfile_${ts}` },
      });
      if (isForbidden(response)) {
        logPass('Operator cannot create access profile');
      } else {
        logFail('Operator access profile', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Operator access profile', error.message);
    }

    logTest('Operator: POST access scheduler forbidden (403)');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/access-schedulers', {
        headers: authHeaders(operatorToken),
        body: { name: `RbacScheduler_${ts}` },
      });
      if (isForbidden(response)) {
        logPass('Operator cannot create access scheduler');
      } else {
        logFail('Operator scheduler', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Operator scheduler', error.message);
    }

    logTest('Operator: POST building forbidden (403)');
    try {
      const response = await makeRequest('POST', '/v1/buildings', {
        headers: authHeaders(operatorToken),
        body: { name: `RbacOpBuilding_${ts}` },
      });
      if (isForbidden(response)) {
        logPass('Operator cannot create building');
      } else {
        logFail('Operator building', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Operator building', error.message);
    }
  }

  if (viewerToken) {
    logTest('Viewer: cannot delete staff user (403)');
    try {
      if (!victimUserId) {
        logFail('Viewer delete user', 'No victim user id');
      } else {
        const response = await makeRequest(
          'DELETE',
          `/v1/extensions/staff/users/${victimUserId}`,
          { headers: authHeaders(viewerToken) },
        );
        if (isForbidden(response)) {
          logPass('Viewer cannot delete users');
        } else {
          logFail('Viewer delete user', `Expected 403, got ${response.status}`);
        }
      }
    } catch (error) {
      logFail('Viewer delete user', error.message);
    }

    logTest('Viewer: privilege escalation via role update forbidden (403)');
    try {
      if (!viewerRoleId) {
        logFail('Viewer escalate role', 'No viewer role id');
      } else {
        const response = await makeRequest(
          'PUT',
          `/v1/extensions/staff/roles/${viewerRoleId}`,
          {
            headers: authHeaders(viewerToken),
            body: { rights: ['*'] },
          },
        );
        if (isForbidden(response)) {
          logPass('Viewer cannot escalate role rights');
        } else {
          logFail('Viewer escalate role', `Expected 403, got ${response.status}`);
        }
      }
    } catch (error) {
      logFail('Viewer escalate role', error.message);
    }

    logTest('Viewer: POST access profile forbidden (403)');
    try {
      const response = await makeRequest('POST', '/v1/extensions/staff/access-profiles', {
        headers: authHeaders(viewerToken),
        body: { name: `RbacProfile_${ts}` },
      });
      if (isForbidden(response)) {
        logPass('Viewer cannot create access profile');
      } else {
        logFail('Viewer access profile', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Viewer access profile', error.message);
    }

    logTest('Viewer: POST building forbidden (403)');
    try {
      const response = await makeRequest('POST', '/v1/buildings', {
        headers: authHeaders(viewerToken),
        body: { name: `RbacBuilding_${ts}` },
      });
      if (isForbidden(response)) {
        logPass('Viewer cannot create building');
      } else {
        logFail('Viewer building', `Expected 403, got ${response.status}`);
      }
    } catch (error) {
      logFail('Viewer building', error.message);
    }
  }

  logTest('Create staff.users.* role and user');
  try {
    const roleRes = await makeRequest('POST', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
      body: {
        name: `RbacStaffUsersWildcard_${ts}`,
        rights: STAFF_USERS_WILDCARD,
      },
    });
    if (roleRes.status === 201 && roleRes.body.data?.id) {
      staffUsersWildcardRoleId = roleRes.body.data.id;
      registry.trackRole(staffUsersWildcardRoleId);
      const userRes = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `StaffWildcardUser_${ts}`,
          email: staffWildcardEmail,
          password: staffWildcardPassword,
          roleId: staffUsersWildcardRoleId,
          hasOSAccessAccount: true,
        },
      });
      if (userRes.status === 201 && userRes.body.data?.id) {
        staffUsersWildcardUserId = userRes.body.data.id;
        registry.trackUser(staffUsersWildcardUserId);
        const swToken = await login(staffWildcardEmail, staffWildcardPassword);
        if (swToken) {
          const createUser = await makeRequest('POST', '/v1/extensions/staff/users', {
            headers: authHeaders(swToken),
            body: {
              name: `SwChild_${ts}`,
              email: `sw-child-${ts}@example.com`,
              password: 'TestPassword123!',
              hasOSAccessAccount: true,
            },
          });
          const createRole = await makeRequest('POST', '/v1/extensions/staff/roles', {
            headers: authHeaders(swToken),
            body: { name: `SwRole_${ts}`, rights: VIEWER_RIGHTS },
          });
          if (createUser.status === 201 && isForbidden(createRole)) {
            logPass('staff.users.* can create users but not roles');
            const swChildId = createUser.body.data?.id;
            if (swChildId) {
              registry.trackUser(swChildId);
            }
          } else {
            logFail(
              'staff.users.*',
              `user=${createUser.status} role=${createRole.status}`,
            );
          }
        } else {
          logFail('staff.users.*', 'Login failed');
        }
      } else {
        logFail('staff.users.* user', `Status ${userRes.status}`);
      }
    } else {
      logFail('staff.users.* role', `Status ${roleRes.status}`);
    }
  } catch (error) {
    logFail('staff.users.*', error.message);
  }

  logTest('Guest-like role: list allowed, create user forbidden');
  try {
    const roleRes = await makeRequest('POST', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
      body: {
        name: `RbacGuestLike_${ts}`,
        rights: GUEST_LIKE_RIGHTS,
      },
    });
    if (roleRes.status === 201 && roleRes.body.data?.id) {
      guestRoleId = roleRes.body.data.id;
      registry.trackRole(guestRoleId);
      const userRes = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `GuestUser_${ts}`,
          email: guestEmail,
          password: guestPassword,
          roleId: guestRoleId,
          hasOSAccessAccount: true,
        },
      });
      if (userRes.status === 201 && userRes.body.data?.id) {
        guestUserId = userRes.body.data.id;
        registry.trackUser(guestUserId);
        const guestToken = await login(guestEmail, guestPassword);
        if (guestToken) {
          const listRes = await makeRequest('GET', '/v1/extensions/staff/users', {
            headers: authHeaders(guestToken),
          });
          const createRes = await makeRequest('POST', '/v1/extensions/staff/users', {
            headers: authHeaders(guestToken),
            body: {
              name: 'GuestFail',
              email: `guest-fail-${ts}@example.com`,
              password: 'TestPassword123!',
              hasOSAccessAccount: true,
            },
          });
          if (listRes.status === 200 && isForbidden(createRes)) {
            logPass('Guest-like: list ok, create denied');
          } else {
            logFail(
              'Guest-like',
              `list=${listRes.status} create=${createRes.status}`,
            );
          }
        } else {
          logFail('Guest-like', 'Login failed');
        }
      } else {
        logFail('Guest-like user', `Status ${userRes.status}`);
      }
    } else {
      logFail('Guest-like role', `Status ${roleRes.status}`);
    }
  } catch (error) {
    logFail('Guest-like', error.message);
  }

  let wildcardRoleId = null;
  let wildcardUserId = null;
  const wildcardEmail = `rbac-wildcard-${ts}@example.com`;
  const wildcardPassword = 'RbacWildcard123!';

  logTest('Create wildcard role ([*]) and user');
  try {
    const roleRes = await makeRequest('POST', '/v1/extensions/staff/roles', {
      headers: authHeaders(rootToken),
      body: { name: `E2E_Wildcard_${ts}`, rights: ['*'] },
    });
    if (roleRes.status === 201 && roleRes.body.data?.id) {
      wildcardRoleId = roleRes.body.data.id;
      registry.trackRole(wildcardRoleId);
      const userRes = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `WildcardUser_${ts}`,
          email: wildcardEmail,
          password: wildcardPassword,
          roleId: wildcardRoleId,
          hasOSAccessAccount: true,
        },
      });
      if (userRes.status === 201 && userRes.body.data?.id) {
        wildcardUserId = userRes.body.data.id;
        registry.trackUser(wildcardUserId);
        logPass('Wildcard role and user created');
      } else {
        logFail('Wildcard user', `Status ${userRes.status}`);
      }
    } else {
      logFail('Wildcard role', `Status ${roleRes.status}`);
    }
  } catch (error) {
    logFail('Wildcard role setup', error.message);
  }

  const wildcardToken = await login(wildcardEmail, wildcardPassword);
  if (wildcardToken) {
    logTest('Wildcard user: can delete staff user (has full catalog via *)');
    try {
      const tempRes = await makeRequest('POST', '/v1/extensions/staff/users', {
        headers: authHeaders(rootToken),
        body: {
          name: `TempDel_${ts}`,
          email: `temp-del-${ts}@example.com`,
          password: 'TestPassword123!',
          hasOSAccessAccount: true,
        },
      });
      const tempId = tempRes.body.data?.id;
      if (tempId) {
        registry.trackUser(tempId);
        const delRes = await makeRequest(
          'DELETE',
          `/v1/extensions/staff/users/${tempId}`,
          { headers: authHeaders(wildcardToken) },
        );
        if (delRes.status === 200 || delRes.status === 204) {
          registry.untrackUser(tempId);
          logPass('Wildcard user can delete with staff.users.delete from *');
        } else if (isForbidden(delRes)) {
          logFail(
            'Wildcard delete',
            `Expected success, got 403: ${forbiddenMessage(delRes)}`,
          );
        } else {
          logFail('Wildcard delete', `Status ${delRes.status}`);
        }
      }
    } catch (error) {
      logFail('Wildcard delete', error.message);
    }

    logTest('Wildcard user: POST building allowed (facilities via *)');
    try {
      await freeBuildingSlot({ makeRequest, authHeaders, token: rootToken });
      const response = await makeRequest('POST', '/v1/buildings', {
        headers: authHeaders(wildcardToken),
        body: { name: `RbacWildcardBldg_${ts}` },
      });
      if (response.status === 201) {
        logPass('Wildcard user can create building');
        const bId = response.body.data?.id;
        if (bId) {
          registry.trackBuilding(bId);
          const delB = await makeRequest('DELETE', `/v1/buildings/${bId}`, {
            headers: authHeaders(rootToken),
          });
          if (delB.status === 200 || delB.status === 204) {
            registry.untrackBuilding(bId);
          }
        }
      } else if (
        response.status === 409 &&
        String(forbiddenMessage(response)).includes('Maximum number of active buildings')
      ) {
        logPass('Wildcard user has create permission (tenant at max buildings limit)');
      } else if (isForbidden(response)) {
        logFail('Wildcard building', forbiddenMessage(response));
      } else {
        logFail('Wildcard building', `Status ${response.status}`);
      }
    } catch (error) {
      logFail('Wildcard building', error.message);
    }
  }

  } finally {
    if (rootToken) {
      logTest('Cleanup test users and roles');
      try {
        await registry.cleanup(rootToken, {
          reassignRoleId: operatorRoleId ?? viewerRoleId,
        });
        logPass('All created users, roles and buildings removed');
      } catch (error) {
        logFail('Cleanup', error.message);
      }
    }

    printSummary('RBAC Rights E2E Tests');
    exit();
  }
}

runTests().catch(handleFatalError);
