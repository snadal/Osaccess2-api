import { DeleteUserDto } from 'src/modules/core/users/use-cases/delete-user/delete-user.dto';

// DTO específico de la extensión para eliminar miembros de staff.
// Reutiliza todos los campos de DeleteUserDto.
export class StaffManagementDeleteMemberDto extends DeleteUserDto {}
