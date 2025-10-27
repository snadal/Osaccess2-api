# RULES

## Reglas de Comunicación entre Módulos

1. **Core Module**: Contiene `Features` con CRUD flexible. Cada Feature (ej. User) posee obligatoriamente un y solo un `Repository` y NO debe jamás usar el `Repository` de otra `Feature`.

2. **Integration Module**: Permite comunicarse con servicios externos (ej. AWS, Omnilock). También pueden ser utilidades específicas de estos servicios.

3. **Extension Module**: Puede usar tanto el `Core` como las `Integrations` para implementar funcionalidades específicas.

4. **Repository Module**: Proporciona acceso a datos externos y persistencia.

## Flujo de Comunicación Permitido

```plaintext
Extension --> Core --> Repository
     |           |
     |           --> Integrations
     |
     --> Integrations
```

## Reglas de Restricción

- ✅ **Extension** puede usar: `Core` + `Integrations`
- ✅ **Core** puede usar: `Repository` + `Integrations`
- ❌ **Integrations** NO pueden usar: `Core`, `Extension`, ni `Repository`
- ❌ **Repository** NO puede usar: `Core`, `Extension`, ni `Integrations`

## Estructura de Módulos

```plaintext
- modules
    - core          # Entidades y CRUD básico
    - extensions    # Funcionalidades específicas
    - integrations  # Servicios externos
    - repository    # Acceso a datos
```

## EN CUENTA PARA RELEAS

- Todos las columnas booleanas deben ser nullable=false e inicializadas con un default.
- Todas las columnas string, number, float, date deben ser nullable=true con default null. Ninguna restriccion de valor unico a nivel DB.
