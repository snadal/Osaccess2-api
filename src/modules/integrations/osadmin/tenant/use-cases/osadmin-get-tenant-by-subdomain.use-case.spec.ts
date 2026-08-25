jest.mock('axios');
jest.mock('src/config', () => ({
  OSADMIN_SERVICE_URL: 'http://osadmin.test',
  OSADMIN_INTEGRATION_API_KEY: 'test-osadmin-integration-api-key',
}));

import axios from 'axios';

import { OSAdminGetTenantBySubdomainUseCase } from './osadmin-get-tenant-by-subdomain..use-case';

describe('OSAdminGetTenantBySubdomainUseCase', () => {
  const useCase = new OSAdminGetTenantBySubdomainUseCase();

  beforeEach(() => {
    jest.clearAllMocks();
    (axios.get as jest.Mock).mockResolvedValue({ data: { data: { id: 10 } } });
  });

  it('GETs extension tenant by id with OSAdmin integration API key', async () => {
    await useCase.execute({ id: 10 });

    expect(axios.get).toHaveBeenCalledWith(
      'http://osadmin.test/v1/extensions/osaccess/tenants/10',
      { headers: { 'x-osadmin-api-key': 'test-osadmin-integration-api-key' } },
    );
  });

  it('GETs extension tenant by subdomain with OSAdmin integration API key', async () => {
    await useCase.execute({ subdomain: 'demo' });

    expect(axios.get).toHaveBeenCalledWith(
      'http://osadmin.test/v1/extensions/osaccess/tenants/subdomain/demo',
      { headers: { 'x-osadmin-api-key': 'test-osadmin-integration-api-key' } },
    );
  });
});
