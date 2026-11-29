# Respuestas — API de FitVal

## Ejercicio 0

Al hacer `git push` directo a `main`, GitHub lo rechaza:

```text
remote: - Changes must be made through a pull request.
remote: - 2 of 2 required status checks are expected.
 ! [remote rejected] main -> main (push declined due to repository rule violations)
```

Después deshice el commit local con `git reset --hard origin/main`.

## Parte 1

**Pregunta 1.** Con PostgreSQL parado, el cliente recibe un `500` con un mensaje genérico (`Internal server error`). En la terminal de NestJS veo el aviso `PostgreSQL: terminating connection...` y el error `ECONNREFUSED` con toda la traza, que el cliente no ve. Es mejor así porque al cliente no se le cuentan detalles internos (rutas, librerías, puertos) que podría aprovechar un atacante; el detalle lo vemos solo nosotros.

## Parte 2

**Pregunta 2.** Con la versión mala salen **7 clases** (todas) y con la versión con `$1` salen **0**. En la versión mala a PostgreSQL le llega `... ILIKE '%zzz' OR 1=1 --%' ORDER BY ...`: la comilla cierra el texto, `OR 1=1` siempre es verdadero y `--` convierte el resto en comentario. Con `$1` el texto se manda aparte como un dato, nunca se interpreta como SQL, así que busca literalmente esa frase y no encuentra nada.

## Parte 3

**Pregunta 3.** Comprobamos que el monitor existe para poder dar un `400` claro. Si no lo hiciéramos, PostgreSQL rechazaría el `INSERT` con un error de clave ajena y el cliente recibiría un `500`, como si el fallo fuera nuestro, cuando en realidad es culpa de la petición.

**Pregunta 4.** Porque la petición está bien hecha (el id existe y tiene el formato correcto); lo que pasa es que choca con los datos que hay (la clase tiene reservas). `400` es para peticiones mal formadas; `409` es para conflictos con el estado actual.

## Parte 4

**Pregunta 5.** El token de Ana lleva `{"sub":1,"iat":...,"exp":...}`: el id del usuario, cuándo se emitió y cuándo caduca (1 hora). No metemos el rol porque el token no se puede cambiar una vez emitido: si el rol cambiara, el token seguiría diciendo lo viejo. Por eso el rol se lee de la base de datos en cada petición.

## Parte 5

**Pregunta 6.** Funciona porque el token solo lleva el id y el `StaffGuard` busca el rol actual de ese usuario en la base de datos en cada petición, así que ya ve `staff`. Si el rol fuera dentro del token, seguiría poniendo `member` hasta que caducara o se hiciera login otra vez (y al revés: a alguien al que se le quitara el permiso lo conservaría hasta que caducara el token).

## Parte 6

**Pregunta 7.** En el ejercicio 6.4 el test no necesita PostgreSQL porque `ClassesService` recibe un `Pool` falso que responde lo que yo le digo (`{ rows: [] }`) y solo compruebo qué hace el servicio con esa respuesta. Lo que **no** puede comprobar es que el SQL esté bien escrito, que las tablas y columnas existan o que las claves ajenas y los `CHECK` se comporten como creo: el falso responde lo que sea sin ejecutar nada.

## Parte 7

**Pregunta 8.** El correo lleva `Date.now()` para que sea distinto en cada ejecución. Con un correo fijo, la segunda vez que ejecutara los tests el registro devolvería `409` (el correo ya existe de la primera vez), fallaría el `beforeAll` y se caerían todos los tests.

## Parte 8

**Pregunta 9.** No es peligroso porque `sort` no llega al SQL tal cual: el DTO solo deja pasar `startsAt`, `activity` o `spots` (`@IsIn`) y `SORT_COLUMNS` los traduce a columnas nuestras. Con `?sort=id;DROP TABLE classes` respondió `400` (`sort must be one of the following values: startsAt, activity, spots`): lo para el `ValidationPipe` antes de llegar al servicio, el SQL nunca se ejecuta y la tabla sigue con sus 7 filas.

## Parte 9

**Pregunta 10.** El login tiene un límite más duro (5 por minuto) porque es el sitio donde un atacante puede probar miles de contraseñas seguidas (ataque de fuerza bruta). Sin `app.set('trust proxy', 1)` en Render, Express vería todas las peticiones con la IP del proxy de Render, así que el contador sería compartido por todos los usuarios: con pocas peticiones entre todos saltaría el `429` para todos.

## Parte 10

**Pregunta 11.** Sin la transacción, la API respondió `400` pero **sí** se guardó Óscar en `trainers` y su especialidad válida (la 5, Fuerza) en `trainer_specialties`; lo que no se guardó fue la 99, que no existe. Quedó un monitor a medias, y `GET /trainers/:id` lo devolvía con `["Fuerza"]`. Con la transacción, el `ROLLBACK` deshace todo y no queda nada. Nuria tiene el id 6 y no el 5 porque el `INSERT` fallido del intento con la especialidad 99 ya había gastado el 5 en la secuencia del `id`, y un `ROLLBACK` no devuelve los números de la secuencia.

## Parte 13

**Pregunta 12.** Quien lo impide es el **navegador**: compara la cabecera `Access-Control-Allow-Origin` (que dice `http://localhost:5173`) con la dirección de la web que hace la petición (`otra-web.com`); como no coinciden, no deja que esa web lea la respuesta, aunque la API sí respondió `200`. Postman (y `curl`) no son navegadores y no aplican esta comprobación, por eso sí pueden leerla.

**Pregunta 13.** En Render, `/api/v1/health` responde `"database": "postgres"`, porque en Supabase la base de datos se llama `postgres` y no `fitval`: la ruta pregunta `current_database()` a la base de datos a la que esté conectada. No he cambiado nada del código; solo la variable `DATABASE_URL`.

**Pregunta 14.** Subí una foto a Carla (`201`, con `photoUrl`) y se veía en `/uploads/...png`. Después del **Manual Deploy**, esa dirección da `404`, pero `GET /api/v1/trainers/1` sigue devolviendo el mismo `photoUrl`. El disco de Render es temporal: cada despliegue arranca un servidor nuevo y se pierde la carpeta `uploads/`, mientras que el `photo_url` está guardado en Supabase, que no se borra. Ahora el monitor apunta a un fichero que ya no existe. Las fotos habría que guardarlas en un almacenamiento de ficheros externo, como **Supabase Storage** (apunte 08, apartado 2), y guardar en la base de datos su dirección pública.

**Pregunta 15.** Con la *Direct connection*, la API arrancó (el `Pool` no se conecta hasta la primera consulta), pero `/api/v1/health` respondió `500` y en los Logs salió `Error: connect ENETUNREACH 2a05:d014:415:500:0:fb0:7925:5a34:5432`. La conexión directa de Supabase solo tiene dirección **IPv6** y Render no tiene salida IPv6, así que no encuentra camino; el *Session pooler* tiene IPv4 y por eso funciona. Al cambiar el `JWT_SECRET`, el mismo token de Ana pasó de `200` a **`401`** (`Token no válido o caducado`): el token se firmó con el secreto viejo y la API ya no puede verificar la firma. Con un login nuevo vuelve a funcionar. Cambiaría el secreto a propósito si se filtrara (por ejemplo, si lo subo por error a GitHub): así todos los tokens que pudiera haber fabricado alguien dejan de valer, aunque todos los usuarios tengan que volver a hacer login.
