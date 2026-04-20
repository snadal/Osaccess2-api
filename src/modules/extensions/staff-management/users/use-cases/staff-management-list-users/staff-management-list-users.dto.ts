import { ListUsersDto } from 'src/modules/core/iam/users/use-cases/list-users/list-users.dto';

// DTO específico de la extensión para listar usuarios de staff.
// Reutiliza todos los filtros de ListUsersDto.
export class StaffManagementListUsersDto extends ListUsersDto {}
