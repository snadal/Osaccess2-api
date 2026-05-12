import { OmitType } from '@nestjs/swagger';
import { UpdateAccessKeyDto } from 'src/modules/core/access/access-keys/use-cases/update-access-key/update-access-key.dto';

/** Same fields as `UpdateAccessKeyDto` except `id` (resource id is only in `PUT .../:id`). */
export class StaffUpdateAccessKeyDto extends OmitType(UpdateAccessKeyDto, [
  'id',
] as const) {}
