import { GetUserDto } from 'src/modules/core/users/use-cases/get-user/get-user.dto';

// DTO específico de la extensión para obtener un miembro de staff por id.
// Reutiliza GetUserDto (id viene del path; query params opcionales).
export class StaffManagementGetMemberDto extends GetUserDto {}
