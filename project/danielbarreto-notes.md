# OS Access 2 Service - Daniel Barreto Notes

## COMPLETADO

- Inicializacion de OS Access 2 con la configuracion del tenant y los primeros usuarios root y admin.
- Entidad de Usuarios con roles y autenticación.
- Paginacion en al respuesta de Get List.
- RequestId en todas las respuestas y guardado en registros log.
- Analizar y definir campos de tablas Tenant entre OSAdmin y OSAcces para evitar duplicado.

## POR HACER

- POST /lock secuencia de inicializacion para upkey, llama a lock/initialize con lockData, devuelve los datos del lock/detail.
- POST /gateway, investigar y adelantar.
- Al generar un usuario con Upkey no guest, replicar a osadmin para registrarlo en upkey-user.
- Exponer endpoint para enviar a OSAdmin informacion general diaria de todos los tenant, con una retension de 6 meses. Incluya cantidad total de peticiones, cantidad de peticiones con error 4xx y 5xx. Cantidad de habitaciones, areas comunes, cerraduras, gateways y cuantos online, cantidad de reservas hotel, cantidad de permisos staff, cantidad por metodo de tarjetas, ekeys, passcodes, cantidad de huespedes y staff y mas. Para cada extension si esta instalada.
- Relacion nueva de Space con Space: Many to Many para areas comunes por defecto, o selecciones por defecto. Abrir consulta.

## REQUISITOS

## IDEAS

- Debe haber una configuracion que se lea desde el front y oculte los SubSpace si los usuarios no lo necesitan (por defecto no se muestran), de manera que funciona similar a la version anterior.
- Para Huespedes en Upkey los usuarios generados tendran una matricula inicial asociada a un TenantId, de tal forma que OSAccess pueda pedir credenciales de Tenant tambien por matricula, se debe permitir en OSAdmin solicitar Tenant por Matricula. Los usuarios de Upkey que entren con correo, consultaran primero a OSAdmin la relacion con uno o vrios Tenants.
- LOGIN UPKEY: OSAdmin sera tabla puente con email, tenantId y pseudoclave fonetica. Se iniciaria con email y contraseña para staff, y solo pseudoclave para guest. A discutir como el sistema diferenciara OSAccess1 de OSAccess2. Mientras, algun tooglefield.
- EKEYS GUEST: Obligatoriamente un usuario Omnilock nuevo por guest para la auditoria correcta. Ademas, modificacion en backend del lockData para permitir abrir aun con doble seguro de cerradura.
- EKEY CO-ADMIN: Necesario transfereir cerraduras al master luego de inicializar, y nueva funcion de eliminar, haciendo una transferencia desde el master para poder eliminarla en usuario coadmin. Obligatorio un usuario Omnilock nuevo por cada staff para la auditoria correcta.

## OTROS

NUEVO:

- Lock sera OneToMany con LockSlot para mantener historial de inicializaciones, pero solo un lock puede tener activo.
  permitir desde Upkey sobreescrivir un nuevo Lock, invalidando el anterior para un mismo lockSlot.

IDEAS DANIEL:

-- Poder hacer POST User sin contraseña pero con un autogen y un send credentials, para solo pasar Nombre e adminUserEmail,
entonces el back genera la contraseña el mismo y se la manda al correo al usuario invitandolo a osaccess.
Solo enviar un correo, si se olvida, pues generar otra y se sobreescribe y se envia. Plantilla por rol.
-- Para tenant tener put tenant sync pull - push con dto de booleanos para cada campo de la db, con esto sincronizar desde osadmin o hacia osadmin.

CHEMA

-- Para Ekeys en el 1 cada vez que se genera una ekey se crean nuevas credenciales, para el 2, al actualizar permisos de un staff o de un huesped, mantener mismas credenciales para los nuevos accesos. Ademas los staff y usuarios no que no tienen acceso a la plataforma osaccess deben entrar con un codigo unico, siempre el mismo codigo.

-- Igualmente, para Passcodes, al hacer cambios de habitación desde la opcion roomMove desde la reserva, permitir cambiar habitacon manteniendo el passcode, y uid de tarjeta.

-- Late checkout, permitir en una reserva extender el periodo de salida. Que tambien se jestiona desde la reserva.

-- Reserva tendria, modificacion de reserva, cambio de habiatacion, late checkout, y regrabar o reenviar los accesos.

-- Distingir para limitar el uso de Desfire, de Desfire Light, de Mifare Classic.

CONVENCION DISTRIBUIDORES
-- Grabación masiva de tarjetas de staff
-- Reserva de areas comunes officina - staff
-- Invitado de Staff, invitado de Officina

ARNAU

-- Registrar Webhooks para reenviar a clientes Auditorias y Eventos de cerraduras., Tal vez mas... Interesa la extension y que tenga su pagina de configuracion para elegir que eventos escuchar en ese webhook.
-- Extension Integradores para generar y administrar varios apikeys y consultar su uso.

LUIS

-- Un Staff no puede modificar sus propios permisos, al menos los no admin...algo asi
-- En audit openings añadir filtro por access groups.

-------------- STANDALONE CARDS

- Un huesped no blacklsitear a staff, un staff no blacklsitear a otro staff, solamente un staff grabando e invalidando anteriores puede blacklsitear una tarjeta propia previa.

- En OSA1 cuando se graba una misma tarjeta de Staff en otro Staff, el registro de tarjetaHotel del Staff anterior no se desactiva. Quedando incluso dos Staff con el mismo UID ambas activas., pero es error, pues la tarjeta contiene solo la ultima grabacion, pero le sale activa y en propiedad de ambos.

- En OSA1 se permite grabar varias veces el mismo UID y aunqie no se da invalidar, salen en propiedad diderentes registros pero con mismo UID y activos. Pero nuevamente solo tiene los datos de la ultima grabacion.

- Posibilidad de agregar nueva feature CardReaderJobs y asi permitir agregar tarjetas por grabar, consumo desde grabadores asyncronos e integraciones.

------------------------------------------------------
CHEMA 20/02/26

—-

Tris ------------
 
En detalles de grabadores de tarjetas agregar para descargar cardosacxess, además en mensajes de error de cardosaccess poner ruta de cardosacxess en el ordenador por defecto para lazar el Exe
 
Campo Ubicación para los gateways
 
Si se quieren grabar más de 50 cerraduras en una tarjeta, lanzar mensaje de error claro de esto
 
Poder reenviar credenciales de reservas desde el detalle de reservas
 
Popup o algo para confirmar que todo fue bien en checkin hogel
 
En español, tarjeta online y tarjeta codificada a los metod de sendcredentials
 
En staff cuando cambia a permisos individuales pierde el perfil
 
Contemplar edificio para remplazar zona o como entidad superior a zona
 
Priorizndo que sea una entidas superior
 
Panel para decidir porque Gateway van los datos a una cerradura
 
Controlar retiradoa de gateways


CHEMA -----------
 
Paralabra para lector de tarjetas -> encoder o grabador de tarjetas
 
En http logs, añadir ene el StatusCode la plabala OK en 200, etc,... Luego en para detail ofrecer una versión amigable de concclucion
 
Nueva pagina como ocupación que muestre todas las habitaciones en grid con card para saber si esta libre o reservada, info variada en la card
 
Aqui podrían ir en la card indicadores como temperatura, si el doble seguro esta puesto, etc, Para hoteles pequeños algo visual
 
Web app con Slide para abrir
 
hacer protoripoi de dialog con pulsado para abrir manteniendo pulsado y llena circulo de 1 seg
 
Para web app pedir localización para solo permitir abrir a menos de 1km del hotel
 
Importante: Cambio de Zona por Building en concepto, y Zona seria como profile que agrupa cosas
 
Pero sin usuario
 
 
En herramientas pag nueva de Reports para ver los reportados por usuario con traceId
 
También Key List Startus de pending, saber cualses keys siguen pendientes
----------------------------------------------------