import { Module } from "@nestjs/common";
import { OSAdminGetTenantBySubdomainController } from "./use-cases/osadmin-get-tenant-by-subdomain.controller";
import { OSAdminGetTenantBySubdomainUseCase } from "./use-cases/osadmin-get-tenant-by-subdomain..use-case";

@Module({
    imports: [],
    controllers: [OSAdminGetTenantBySubdomainController],
    providers: [OSAdminGetTenantBySubdomainUseCase],
    exports: [OSAdminGetTenantBySubdomainUseCase],
})

export class OSAdminTenantModule { }