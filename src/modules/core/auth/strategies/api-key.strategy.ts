import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy as CustomStrategy } from 'passport-custom';
import { Request } from 'express';
import { GetTenantUseCase } from '../../tenant/queries/get-tenant/get-tenant.use-case';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(CustomStrategy, 'api-key') {
  
  // constructor(private readonly getTenantUseCase: GetTenantUseCase) {
    constructor() {
      super();
    }

  async validate(req: Request): Promise<any> {
    const apiKey = req.header('x-api-key');
    // const tenant = await this.getTenantUseCase.execute({});
    
    // console.log("🚀 ~ ApiKeyStrategy ~ validate ~ tenant.apiKey:", tenant.apiKey)
    // TODO: we should obtain apikey from the tenant table, but for now we are using a hardcoded value, as the constructor is not working when injecting the GetTenantUseCase
    if (apiKey === "asdfsdfsdfsdsdef") {
      return { apiKey, role: 'apikeyuser' };
    }
    return null; // → triggers 401
  }
}