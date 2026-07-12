import { ListUsersDto } from 'src/modules/core/iam/users/use-cases/list-users/list-users.dto';

// Hotel extension DTO for listing hotel users.
// Reutiliza todos los filtros de ListUsersDto.
export class HotelListUsersDto extends ListUsersDto {}
