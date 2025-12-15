import {
    Body,
    Controller,
    Get,
    Post,
    Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CreateEkeyUseCase } from './create-ekey.use-case';
import { CreateEKeyDto } from './create-ekey.dto';

@SwaggerDecorator('Core - EKeys')
@Controller()
export class CreateEkeyController {
    constructor(
        private readonly createEKeyUseCase: CreateEkeyUseCase,
    ) { }

    @Roles(USER_ENTITY_ROLE_ENUM.ANY)
    @Get('ekeys/validate-extension')
    @Version('1')
    @ApiOperation({
        summary: 'Validate if tenant has Ekey method extension enabled',
        description: 'Validates if the tenant has the Ekey method extension enabled by checking the hasEkeyMethodExtension field in Extension Settings',
    })
    async validateEkeyExtension(): Promise<any> {
        return await this.createEKeyUseCase.execute({} as CreateEKeyDto);
    }

    @Roles(USER_ENTITY_ROLE_ENUM.ANY)
    @Post('ekeys')
    @Version('1')
    @ApiOperation({
        summary: 'Create a new EKey',
        description: 'Creates a new EKey for the tenant after validating the extension settings',
    })
    async createEkey(@Body() createEKeyDto: CreateEKeyDto): Promise<any> {
        return await this.createEKeyUseCase.execute(createEKeyDto);
    }
}

