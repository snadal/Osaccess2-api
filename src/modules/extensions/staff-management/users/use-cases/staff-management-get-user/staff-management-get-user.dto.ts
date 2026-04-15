import { GetUserDto } from 'src/modules/core/iam/users/use-cases/get-user/get-user.dto';

// DTO específico de la extensión para obtener un usuario de staff por id.
// Reutiliza GetUserDto (id viene del path; query params opcionales).
export class StaffManagementGetUserDto extends GetUserDto {}
