import { UpdateUserDto } from 'src/modules/core/users/use-cases/update-user/update-user.dto';

// DTO específico de la extensión para actualizar usuarios de staff.
// Reutiliza todos los campos de UpdateUserDto.
export class StaffManagementUpdateUserDto extends UpdateUserDto {}
