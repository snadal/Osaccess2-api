# OSAccess 2 - AccessScope Rules

## Objetivo

Definir que representa `AccessScope`, que combinaciones se permiten y como debe resolverse a `LockSlot`.

`AccessScope` conecta:

- lenguaje de negocio
- jerarquia fisica
- emision de credenciales
- conflictos
- auditoria

---

## Definicion

`AccessScope` representa un alcance autorizado de acceso fisico.

No representa:

- ocupacion comercial
- reserva de cama
- contexto UX de una extension
- detalle de sincronizacion con proveedor

En otras palabras:

- `AccessScope` dice a que parte del mundo fisico se autoriza acceso
- no dice aun como se materializa tecnicamente

---

## Owner del scope

Un `AccessScope` pertenece exactamente a uno de estos owners:

- `Access`
- `AccessProfile`

Nunca a ambos a la vez.

## Regla

- `num_nonnulls(access_id, access_profile_id) = 1`

---

## Scope types permitidos

- `BUILDING`
- `FLOOR`
- `SPACE`
- `SUB_SPACE`
- `LOCK_SLOT`

## Lectura

- `BUILDING`
  - autoriza todos los `LockSlot` efectivos del edificio

- `FLOOR`
  - autoriza todos los `LockSlot` efectivos del piso

- `SPACE`
  - autoriza todos los `LockSlot` efectivos del espacio

- `SUB_SPACE`
  - autoriza todos los `LockSlot` efectivos resolubles del subespacio

- `LOCK_SLOT`
  - autoriza directamente una puerta o ubicacion concreta

---

## Regla semantica principal

`AccessScope` es siempre positivo e inclusivo.

Eso significa:

- la semantica es union
- no hay exclusiones en esta primera version

Ejemplo:

- `FLOOR 2`
- `LOCK_SLOT gimnasio`

significa:

- acceso a todo el piso 2
- mas el gimnasio

No significa:

- todo el piso 2 excepto algo

## Recomendacion

No introducir `DENY` o exclusiones en esta fase.

Si en el futuro hace falta:

- modelarlo aparte
- no romper el modelo simple actual

---

## Invariantes fuertes

## 1. Todos los targets deben pertenecer al mismo tenant

No se permite:

- `Access` de tenant A apuntando a `Floor` de tenant B

## 2. Todos los targets deben estar vigentes

No se debe crear scope hacia:

- entidades borradas
- entidades no resolubles

## 3. No duplicados por owner

No se permite repetir:

- mismo `scope_type`
- mismo `target_id`
- mismo owner

## 4. No redundancia ancestro-descendiente dentro del mismo owner

Si el mismo owner ya tiene:

- `BUILDING B1`

no debe guardar ademas:

- `FLOOR F1` de ese building
- `SPACE S1` de ese building
- `SUB_SPACE SS1` de ese building
- `LOCK_SLOT LS1` de ese building

Lo mismo aplica para:

- `FLOOR` vs sus `SPACE` / `SUB_SPACE` / `LOCK_SLOT`
- `SPACE` vs sus `SUB_SPACE` / `LOCK_SLOT`
- `SUB_SPACE` vs sus `LOCK_SLOT`

## Regla canonica

El conjunto persistido de scopes debe ser el minimo conjunto no redundante que represente el acceso.

---

## Regla importante sobre `SUB_SPACE`

En este producto:

- cada `Space` tiene un `SubSpace` por defecto
- ese `SubSpace` por defecto contiene el acceso base del espacio
- normalmente incluye el `LockSlot` principal de entrada

Y ademas:

- los `SubSpace` complementarios pueden anadirse libremente
- pero cuando se autoriza un `SubSpace` complementario, el sistema debe autorizar tambien el `SubSpace` por defecto del mismo `Space`

## Consecuencia

Un `SUB_SPACE` complementario nunca debe quedar aislado como acceso efectivo final.

Siempre arrastra:

- el `SUB_SPACE` por defecto del `Space` padre

---

## Resolubilidad de `SUB_SPACE`

`SUB_SPACE` si puede existir en `AccessScope`, pero solo si es deterministamente resoluble a uno o mas `LockSlot`.

## Modos validos de resolucion

### 1. Directo

El `SubSpace` tiene sus propios `LockSlot`.

### 2. Heredado

El `SubSpace` no tiene `LockSlot` propio, pero hereda los `LockSlot` fisicos del `Space` padre.

Ejemplo:

- una cama de hostal hereda la puerta del cuarto

### 3. Complementario con arrastre del por defecto

Si el `SubSpace` es complementario:

- primero se incorpora el `SubSpace` por defecto del mismo `Space`
- despues se resuelven ambos

Esto no es opcional; es una regla de negocio del producto.

### 4. Mapeado

El `SubSpace` esta vinculado explicitamente a uno o varios `LockSlot` mediante una configuracion de resolucion.

## Cuando no debe persistirse como `AccessScope`

No deberia quedar como `SUB_SPACE` persistido en core si:

- no tiene `LockSlot` propio
- no hereda `LockSlot` del padre
- no tiene un mapeo explicito

En ese caso, la extension debe traducirlo antes.

---

## Normalizacion recomendada

Cuando una extension o caso de uso envie scopes al core:

1. validar owner
2. validar tenant
3. validar existencia de targets
4. si hay `SUB_SPACE` complementarios, incorporar su `SUB_SPACE` por defecto del mismo `Space`
5. expandir jerarquia para detectar ancestros y descendientes
6. eliminar redundancias
7. persistir solo el conjunto minimo

Ejemplo:

Entrada:

- `FLOOR 2`
- `SPACE 201`
- `LOCK_SLOT gym-door`

Si `SPACE 201` pertenece a `FLOOR 2`, el resultado normalizado sera:

- `FLOOR 2`
- `LOCK_SLOT gym-door`

Ejemplo con `SUB_SPACE` complementario:

Entrada:

- `SUB_SPACE bed-A`

Si `bed-A` es complementario de `SPACE room-101`, la normalizacion debe incorporar tambien el `SUB_SPACE` por defecto de `room-101`.

---

## Resolucion a `LockSlot`

Toda operacion critica debe trabajar sobre `LockSlot` efectivos, no sobre scopes crudos.

Esto aplica a:

- emision de `CredentialGrant`
- validacion de acceso
- conflictos
- reporting de cobertura

## Algoritmo recomendado

1. tomar el conjunto de `AccessScope`
2. expandir cada scope hasta `LockSlot`
3. unir resultados
4. eliminar duplicados
5. usar ese conjunto como verdad efectiva del acceso

## Reglas por tipo

- `BUILDING`
  - baja a todos los `LockSlot` del building

- `FLOOR`
  - baja a todos los `LockSlot` del floor

- `SPACE`
  - baja a todos los `LockSlot` del space

- `SUB_SPACE`
  - si es `DEFAULT`, baja a sus `LockSlot` efectivos
  - si es complementario, primero incorpora el `SUB_SPACE` `DEFAULT` del mismo `Space` y luego resuelve ambos

- `LOCK_SLOT`
  - se resuelve a si mismo

## Ejemplo hostel

- la cama es la unidad de estancia
- la puerta real es la del cuarto

Con la regla aprobada:

- `SubSpace bed-A` es complementario
- el resolver incorpora automaticamente `SubSpace default-room-101`
- el acceso efectivo incluye la puerta principal del cuarto

---

## Reglas por extension

El core permite todos los `scope_type`.

Las `extensions` pueden restringirlos.

## Hotel

Recomendacion:

- permitir principalmente:
  - `LOCK_SLOT`
  - `SPACE`
  - `SUB_SPACE` cuando sea resoluble

No recomendaria por defecto:

- `BUILDING`
- `FLOOR`

para huespedes

## Staff

Permitir:

- `BUILDING`
- `FLOOR`
- `SPACE`
- `SUB_SPACE`
- `LOCK_SLOT`

## Office

Permitir:

- `FLOOR`
- `SPACE`
- `LOCK_SLOT`

segun politicas del vertical

---

## Relacion con `AccessProfile`

`AccessProfile` debe comportarse como plantilla.

## Recomendacion fuerte

Cuando se crea un `Access` desde perfil:

- copiar scopes del `AccessProfile`
- no depender en tiempo real de los scopes del perfil

Eso significa:

- cambios futuros del perfil no cambian automaticamente accesos ya emitidos

Si en el futuro quereis reaplicar perfil:

- hacerlo con un caso de uso explicito

---

## Relacion con conflictos

Los conflictos no deben evaluarse contra scopes crudos.

Deben evaluarse contra:

- `LockSlot` efectivos
- ventana temporal

Ejemplo:

- `FLOOR 2` y `LOCK_SLOT room-201`

pueden parecer distintos como scope crudo

pero son conflictivos si resuelven al mismo `LockSlot` y la regla de negocio lo considera incompatible.

Esto aplica especialmente a `SUB_SPACE` complementarios:

- aunque el usuario crea que pidio solo una cama
- el conflicto fisico real debe evaluarse tambien contra los `LockSlot` heredados del `SUB_SPACE` por defecto

---

## Reglas SQL / integridad

## Lo que si haria en base de datos

- unicidad por owner + `scope_type` + `target_id`
- check para exigir un solo owner

## Lo que haria en aplicacion

- validacion de tenant
- validacion de jerarquia
- deteccion de redundancia ancestro-descendiente
- resolucion a `LockSlot`
- incorporacion del `SUB_SPACE` por defecto cuando el scope sea complementario

Esto ultimo es mas facil y mantenible en capa de aplicacion que en constraints SQL complejos.

---

## Servicio recomendado

Crearia un servicio de dominio o aplicacion como:

- `AccessScopeResolver`

Responsabilidades:

- validar scopes
- normalizar scopes
- resolver a `LockSlot`
- detectar redundancias
- incorporar el `SUB_SPACE` por defecto cuando aplique

Y quiza otro como:

- `AccessScopePolicy`

para restricciones por vertical si se quiere reutilizar fuera de HTTP.

---

## Recomendacion final

Mi propuesta concreta es esta:

1. `AccessScope` sigue siendo una lista de scopes positivos.
2. Se persiste un conjunto minimo no redundante.
3. Toda logica importante opera sobre `LockSlot` efectivos derivados.
4. `SUB_SPACE` solo debe persistirse si es resoluble fisicamente.
5. Un `SUB_SPACE` complementario arrastra siempre el `SUB_SPACE` por defecto de su `Space`.
6. Las extensiones traducen lenguaje de negocio a scope fisico valido cuando haga falta.
7. `AccessProfile` copia sus scopes al `Access`; no hay dependencia dinamica.

Esta combinacion os deja un modelo:

- simple
- estable
- auditable
- compatible con hotel, staff y office
- y sin arrastrar ambiguedad estructural
