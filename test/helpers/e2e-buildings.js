/**
 * Frees an active-building slot when the tenant is at the 5-building limit.
 */

const DISPOSABLE_NAME =
  /^(Rbac|E2E|Test|Building|Multi|Dup|Renamed|Wildcard|Floor|Space|SubSpace|Profile|Main|Second|OSAccess|Victim|Temp|Dbg|Zone|Card)/i;

async function ensureActiveBuildingCapacity({
  makeRequest,
  authHeaders,
  token,
  maxActive = 5,
}) {
  const headers =
    typeof authHeaders === 'function' ? authHeaders(token) : authHeaders;

  for (let attempt = 0; attempt < 10; attempt++) {
    const list = await makeRequest('GET', '/v1/buildings', { headers });
    const buildings = list.body?.data || [];
    if (buildings.length < maxActive) {
      return buildings.length;
    }

    const candidates = [...buildings].reverse().sort((a, b) => {
      const score = name =>
        DISPOSABLE_NAME.test(name || '')
          ? 2
          : /test|e2e|rbac|_\d+/i.test(name || '')
            ? 1
            : 0;
      return score(b.name) - score(a.name);
    });

    let removed = false;
    for (const disposable of candidates) {
      if (!disposable?.id) {
        continue;
      }

      const del = await makeRequest('DELETE', `/v1/buildings/${disposable.id}`, {
        headers,
      });
      if (del.status === 200 || del.status === 204) {
        removed = true;
        break;
      }
    }

    if (!removed) {
      return buildings.length;
    }
  }

  const final = await makeRequest('GET', '/v1/buildings', { headers });
  return (final.body?.data || []).length;
}

async function resolveBuildingForTests({
  makeRequest,
  authHeaders,
  token,
  namePrefix = 'Test Building',
}) {
  await ensureActiveBuildingCapacity({ makeRequest, authHeaders, token });

  const headers =
    typeof authHeaders === 'function' ? authHeaders(token) : authHeaders;

  const createResponse = await makeRequest('POST', '/v1/buildings', {
    headers,
    body: { name: `${namePrefix} ${Date.now()}` },
  });

  if (createResponse.status === 201 && createResponse.body?.data?.id) {
    return { id: createResponse.body.data.id, created: true };
  }

  if (createResponse.status === 409) {
    const list = await makeRequest('GET', '/v1/buildings', { headers });
    const buildings = list.body?.data || [];
    const reusable =
      [...buildings]
        .reverse()
        .find(b => DISPOSABLE_NAME.test(b.name || '')) ||
      [...buildings]
        .reverse()
        .find(b => /test|e2e|rbac|_\d+/i.test(b.name || ''));

    if (reusable?.id) {
      return { id: reusable.id, created: false };
    }
  }

  return { id: null, created: false };
}

module.exports = {
  ensureActiveBuildingCapacity,
  resolveBuildingForTests,
};
