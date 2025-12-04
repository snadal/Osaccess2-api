# How to use cursor

1. Make him undestand what are you going to do
2. Obtener el resumen en flujo
3. Ask point by point
4. Vas guardando cada respuesta
5. Luego vulver a vscode y de alli vas resisando  punto a punto lo que ha hecho

## Resumen del flujo

1. Validar extensión de Ekey: verificar que el tenant tenga `hasEkeyMethodExtension` activado en `ExtensionSettings`.
2. Obtener usuario: obtener el usuario que recibirá la ekey (desde `permissionId` o `userCreatorId`).
3. Verificar/crear usuario en Omnilock:
   - Si el usuario no tiene `omnilockUsername` y `omnilockPassword`, crear un usuario en Omnilock con `PostOmnilockUserRegisterUseCase`.
   - Guardar las credenciales en la base de datos (campos `omnilockUsername` y `omnilockPassword` en `User`).
4. Obtener lockSlots: obtener los lockSlots asociados a la permission (espacios y subespacios).
5. Validar locks válidos: verificar que los lockSlots tengan locks válidos (con `externalId`).
6. Enviar ekey usando token master: usar `PutOmnilockKeySendUseCase` con el token del tenant master (no del usuario destino) para crear la ekey.
7. Login con credenciales del usuario destino: autenticarse en Omnilock con las credenciales del usuario destino.
8. Listar ekeys existentes: llamar a key list para obtener las ekeys existentes del usuario.
9. Confirmar existencia: verificar si ya existe una ekey para los lockSlots antes de crear nuevas.

## Observaciones

- El archivo `create-ekey.controller.ts` parece ser un duplicado del use-case (debería ser un controller, no un use-case).
- El código está incompleto (línea 65 tiene un `for` sin terminar).
- Necesitarás un endpoint de Omnilock para listar keys de un usuario (key list), similar a `get-omnilock-card-list`.

¿Quieres que implemente este flujo completo o prefieres que aclare alguna parte antes?
