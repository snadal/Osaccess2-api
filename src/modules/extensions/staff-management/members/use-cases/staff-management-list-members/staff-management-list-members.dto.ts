import { ListUsersDto } from 'src/modules/core/users/use-cases/list-users/list-users.dto';

// DTO específico de la extensión para listar miembros de staff.
// Reutiliza todos los filtros de ListUsersDto.
export class StaffManagementListMembersDto extends ListUsersDto {}
