import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { StaffLookupAccessByCardUidDto } from './staff-lookup-access-by-card-uid.dto';
import { StaffLookupAccessByCardUidResponseDto } from './staff-lookup-access-by-card-uid.response';
import { StaffLookupAccessByCardUidUseCase } from './staff-lookup-access-by-card-uid.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffLookupAccessByCardUidController {
  constructor(
    private readonly staffLookupAccessByCardUidUseCase: StaffLookupAccessByCardUidUseCase,
  ) {}

  @Get('extensions/staff/access-keys/lookup-by-card-uid')
  @Version('1')
  @RequireRights('staff.users.list')
  @ApiOperation({
    summary: 'Resolve staff access by physical keycard UID',
    description:
      'Looks up the KEYCARD_ONLINE access key whose value matches the decimal card UID, then returns the linked credential, access policy, and owner.',
  })
  async lookupByCardUid(
    @Query() dto: StaffLookupAccessByCardUidDto,
  ): Promise<StaffLookupAccessByCardUidResponseDto> {
    return await this.staffLookupAccessByCardUidUseCase.execute(dto);
  }
}
