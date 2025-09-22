# RULES

1. Existe un `Core` con `Features` con CRUD flexible, cada Feature (eg. User) posee obligatoriamente un y solo un `Repository` y NO debe jamas usar el `Repository` de otra `Feature`.
2. Existen `Integrations` que permiten comunicarse con servicios externos (eg. AWS, Omnilock), tambien pueden ser utilidades especificas de estos servicios.
3. El `Core` (CRUD) y las `Intergrations` (APIs externas) no pueden comunicarse ni llamarse entre si. Para esto existe las `Extensions` que son una extension del `Core` y de las `Intergrations` donde se define logica de negocio.
4. Las `Extentions` ni tampoco las Integrations deben llamar jamas a un `Repository` de una `Feature` del `Core`.

```plaintext
Extension --> Core --> Repository
          --> Integrations
```

```plaintext
- modules
    - core
    - extensions
    - integrations
    - repository
```

## TODO

- Cambiar Services por Integrations
- Sacar Repository de Core hacia Modules
- Pasar core/auth a extensions/auth
- Revisar todos los import, funciones cruzadas

## EN CUENTA RELEAS

- Todos las columnas booleanas deben ser nullable=false e inicializadas con un default.
- Todas las columnas string, number, float, date deben ser nullable=true con default null. Ninguna restriccion de valor unico a nivel DB.
