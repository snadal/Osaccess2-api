import { ListPermissionDto } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.dto';

// DTO específico de la extensión para listar reservas de hotel.
// Reutiliza todos los filtros de ListPermissionDto.
export class HotelManagementListReservationsDto extends ListPermissionDto {}
