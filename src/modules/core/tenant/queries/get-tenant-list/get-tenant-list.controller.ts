import { Controller, Get, Query, UseGuards } from "@nestjs/common";

import { JwtAuthGuard } from "src/modules/core/auth/guards/jwt-auth.guard";
import { GetTenantListDto } from "./get-tenant.list.dto";
import { GetTenantListUserCase } from "./get-tenant-list.user-case";


@Controller('tenants')
export class GetTenantListController {
    constructor(private readonly getTenantListUserCase: GetTenantListUserCase){}

    @UseGuards(JwtAuthGuard)
    @Get()
    async getTenantList(@Query() getTenantListDto: GetTenantListDto) {
        return this.getTenantListUserCase.execute(getTenantListDto)
    }
}