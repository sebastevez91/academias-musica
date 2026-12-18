# 02 - Crear mi academia

Como usuario registrado, quiero crear mi academia para empezar a
gestionar cursos, profesores y alumnos.

## Criterios de aceptación
- Desde /panel puedo crear una academia con nombre, dirección y ciudad.
- Se genera un slug a partir del nombre ("Escuela Do Re Mi" → escuela-do-re-mi).
  Si ya existe, se agrega un número (escuela-do-re-mi-2).
- Al crearla quedo como ADMIN de esa academia y voy a /panel/[slug].
- /panel lista todas las academias donde tengo algún rol.
- Si entro a /panel/[slug] de una academia donde no tengo rol, veo un 404.
- La academia se crea con estado PENDING.