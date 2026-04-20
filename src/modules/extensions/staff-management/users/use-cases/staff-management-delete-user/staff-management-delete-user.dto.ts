import { DeleteUserDto } from 'src/modules/core/iam/users/use-cases/delete-user/delete-user.dto';

// DTO específico de la extensión para eliminar usuarios de staff.
// Reutiliza todos los campos de DeleteUserDto.
export class StaffManagementDeleteUserDto extends DeleteUserDto {}
