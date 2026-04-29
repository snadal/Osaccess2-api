const { ADMIN_EMAIL, ADMIN_PASSWORD, TENANT_ID } = require('./config');
const { createTestContext } = require('./common');

const {
  log,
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
  printHeader('Space Groups E2E Tests');

  let adminToken = null;
  let createdBuildingId = null;
  let createdFloorId = null;
  let createdSpaceIdA = null;
  let createdSpaceIdB = null;
  let createdSpaceGroupId = null;

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SETUP] Admin Login and Dependencies Creation', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /api/v1/extensions/auth/login - Admin Login');
  try {
    const response = await makeRequest('POST', '/api/v1/extensions/auth/login', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });

    if (response.status === 200 && response.body.accessToken) {
      adminToken = response.body.accessToken;
      logPass('Admin login successful');
    } else {
      logFail('Admin login', `Status: ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Admin login', error.message);
    exit();
  }

  const authHeaders = {
    'x-tenant-id': TENANT_ID,
    Authorization: `Bearer ${adminToken}`,
  };

  logTest('POST /api/v1/buildings - Create Building');
  try {
    const response = await makeRequest('POST', '/api/v1/buildings', {
      headers: authHeaders,
      body: { name: `SG Building ${Date.now()}` },
    });
    if (response.status === 201 && response.body?.data?.id) {
      createdBuildingId = response.body.data.id;
      logPass(`Building created: ${createdBuildingId}`);
    } else {
      logFail('Create building', `Expected 201, received ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Create building', error.message);
    exit();
  }

  logTest('POST /api/v1/floors - Create Floor');
  try {
    const response = await makeRequest('POST', '/api/v1/floors', {
      headers: authHeaders,
      body: { buildingId: createdBuildingId, name: `SG Floor ${Date.now()}` },
    });
    if (response.status === 201 && response.body?.data?.id) {
      createdFloorId = response.body.data.id;
      logPass(`Floor created: ${createdFloorId}`);
    } else {
      logFail('Create floor', `Expected 201, received ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Create floor', error.message);
    exit();
  }

  logTest('POST /api/v1/spaces - Create Space A');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'ROOM',
        code: Date.now() % 10000,
      },
    });
    if (response.status === 201 && response.body?.data?.id) {
      createdSpaceIdA = response.body.data.id;
      logPass(`Space A created: ${createdSpaceIdA}`);
    } else {
      logFail('Create space A', `Expected 201, received ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Create space A', error.message);
    exit();
  }

  logTest('POST /api/v1/spaces - Create Space B');
  try {
    const response = await makeRequest('POST', '/api/v1/spaces', {
      headers: authHeaders,
      body: {
        floorId: createdFloorId,
        type: 'COMMON_AREA',
        code: (Date.now() + 1) % 10000,
      },
    });
    if (response.status === 201 && response.body?.data?.id) {
      createdSpaceIdB = response.body.data.id;
      logPass(`Space B created: ${createdSpaceIdB}`);
    } else {
      logFail('Create space B', `Expected 201, received ${response.status}`);
      exit();
    }
  } catch (error) {
    logFail('Create space B', error.message);
    exit();
  }

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Space Groups CRUD + Membership', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  const groupName = `SG-${Date.now()}`;

  logTest('POST /api/v1/space-groups - Create Space Group');
  try {
    const response = await makeRequest('POST', '/api/v1/space-groups', {
      headers: authHeaders,
      body: { name: groupName },
    });
    if (response.status === 201 && response.body?.data?.id) {
      createdSpaceGroupId = response.body.data.id;
      logPass(`Space group created: ${createdSpaceGroupId}`);
    } else {
      logFail('Create space group', `Expected 201, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create space group', error.message);
  }

  if (createdSpaceGroupId) {
    logTest('GET /api/v1/space-groups/:id - Get Space Group by ID');
    try {
      const response = await makeRequest(
        'GET',
        `/api/v1/space-groups/${createdSpaceGroupId}`,
        { headers: authHeaders },
      );
      if (response.status === 200 && response.body?.data?.id === createdSpaceGroupId) {
        logPass('Space group retrieved successfully');
      } else {
        logFail('Get space group by id', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Get space group by id', error.message);
    }

    logTest('GET /api/v1/space-groups - List Space Groups');
    try {
      const response = await makeRequest('GET', '/api/v1/space-groups', {
        headers: authHeaders,
      });
      if (response.status === 200 && Array.isArray(response.body?.data)) {
        logPass('Space groups listed successfully');
      } else {
        logFail('List space groups', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('List space groups', error.message);
    }

    logTest('PUT /api/v1/space-groups/:id - Update Space Group');
    try {
      const response = await makeRequest(
        'PUT',
        `/api/v1/space-groups/${createdSpaceGroupId}`,
        {
          headers: authHeaders,
          body: { name: `${groupName}-UPDATED` },
        },
      );
      if (response.status === 200 && response.body?.data?.name === `${groupName}-UPDATED`) {
        logPass('Space group updated successfully');
      } else {
        logFail('Update space group', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Update space group', error.message);
    }

    logTest('POST /api/v1/space-groups/:id/spaces - Add Spaces to Group');
    try {
      const response = await makeRequest(
        'POST',
        `/api/v1/space-groups/${createdSpaceGroupId}/spaces`,
        {
          headers: authHeaders,
          body: { spaceIds: [createdSpaceIdA, createdSpaceIdB] },
        },
      );
      const spaces = response.body?.data?.spaces || [];
      if (response.status === 200 && spaces.length >= 2) {
        logPass('Spaces added to group successfully');
      } else {
        logFail('Add spaces to group', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add spaces to group', error.message);
    }

    logTest('DELETE /api/v1/space-groups/:id/spaces - Remove Space from Group');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/space-groups/${createdSpaceGroupId}/spaces`,
        {
          headers: authHeaders,
          body: { spaceIds: [createdSpaceIdB] },
        },
      );
      if (response.status === 200) {
        logPass('Space removed from group successfully');
      } else {
        logFail('Remove spaces from group', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Remove spaces from group', error.message);
    }

    logTest('POST /api/v1/space-groups/:id/spaces - Add Spaces (Invalid Space)');
    try {
      const response = await makeRequest(
        'POST',
        `/api/v1/space-groups/${createdSpaceGroupId}/spaces`,
        {
          headers: authHeaders,
          body: { spaceIds: [99999999] },
        },
      );
      if (response.status === 400 || response.status === 404) {
        logPass(`Invalid space rejected (${response.status})`);
      } else {
        logFail('Add invalid space id', `Expected 400/404, received ${response.status}`);
      }
    } catch (error) {
      logFail('Add invalid space id', error.message);
    }

    logTest('DELETE /api/v1/space-groups/:id - Delete Space Group');
    try {
      const response = await makeRequest(
        'DELETE',
        `/api/v1/space-groups/${createdSpaceGroupId}`,
        {
          headers: authHeaders,
        },
      );
      if (response.status === 200) {
        logPass('Space group deleted successfully');
      } else {
        logFail('Delete space group', `Expected 200, received ${response.status}`);
      }
    } catch (error) {
      logFail('Delete space group', error.message);
    }
  }

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[SECTION] Authentication', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  logTest('POST /api/v1/space-groups - Create without token');
  try {
    const response = await makeRequest('POST', '/api/v1/space-groups', {
      headers: { 'x-tenant-id': TENANT_ID },
      body: { name: `NoToken-${Date.now()}` },
    });
    if (response.status === 401) {
      logPass('Create without token rejected');
    } else {
      logFail('Create without token', `Expected 401, received ${response.status}`);
    }
  } catch (error) {
    logFail('Create without token', error.message);
  }

  log('\n═══════════════════════════════════════════════════════════', 'blue');
  log('[CLEANUP]', 'blue');
  log('═══════════════════════════════════════════════════════════', 'blue');

  if (createdSpaceIdA) {
    await makeRequest('DELETE', `/api/v1/spaces/${createdSpaceIdA}`, { headers: authHeaders });
  }
  if (createdSpaceIdB) {
    await makeRequest('DELETE', `/api/v1/spaces/${createdSpaceIdB}`, { headers: authHeaders });
  }
  if (createdFloorId) {
    await makeRequest('DELETE', `/api/v1/floors/${createdFloorId}`, { headers: authHeaders });
  }
  if (createdBuildingId) {
    await makeRequest('DELETE', `/api/v1/buildings/${createdBuildingId}`, {
      headers: authHeaders,
    });
  }

  printSummary();
  exit();
}

runTests().catch(handleFatalError);
