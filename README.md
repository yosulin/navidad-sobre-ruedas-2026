# Navidad sobre ruedas 2026

Guía móvil en castellano para el viaje en autocaravana del 12 al 20 de diciembre de 2026. Web estática, sin instalación ni compilación.

## Uso local

Servir este directorio con un servidor HTTP estático. Abrir la dirección indicada por el servidor. También puede abrirse `index.html` directamente, con limitaciones en el guardado y sin service worker.

## GitHub Pages

Subir los archivos a la raíz del repositorio `navidad-sobre-ruedas-2026`. En Settings > Pages, elegir Deploy from a branch, rama `main`, carpeta `/ (root)`. No se necesita un workflow ni dependencias. `.nojekyll` evita el procesado Jekyll.

Publicación autorizada por el propietario para divulgar el itinerario con sus fechas y lugares. Destino: https://yosulin.github.io/navidad-sobre-ruedas-2026/

## Contenido y límites

- Calendario basado en el cuaderno familiar. Mulhouse es opcional; Europa-Park ocupa todo el día.
- Las distancias y tiempos son márgenes de planificación, no resultados de un cálculo de rutas. Recalcular según las dimensiones, peso, tráfico y ruta elegida. Los enlaces de Google Maps no validan gálibos ni restricciones de autocaravanas.
- Pernoctas: las verificaciones y pendientes se indican por separado en cada ficha. No se afirma que todas estén valladas, vigiladas, abiertas o disponibles. No hay reservas hechas.
- Metz: camping #9365 cerrado en invierno; área exterior #8640 distinta, con reseñas de diciembre y limitaciones de capacidad, acceso y electricidad. La preferencia por recinto cerrado sigue pendiente.
- Meteorología bajo consulta: Open-Meteo, fechas exactas de cada destino, hasta 16 días de horizonte y copia local con fecha. Si falta un día, se muestra sin previsión. No se precargan valores ficticios.
- Las listas, visitas y presupuesto se guardan por navegador mediante localStorage; sin sincronización entre móviles. Exportación e importación JSON para trasladar una copia manualmente.
- Lectura offline de los archivos locales con service worker tras cargar la guía por HTTP localhost o HTTPS. La foto de portada, el mapa geográfico y los servicios externos requieren conexión.
- La guía no contiene nombres familiares, edad de menores, matrículas, documentos ni números de reservas. El PDF original no se incluye en el repositorio.

## Fuentes

Enlaces oficiales y fichas de Park4Night dentro de la guía. Consultados el 10 de diciembre de 2026. Cada fuente mantiene su propio contenido y condiciones.

Imagen de portada enlazada a Wikimedia Commons, autor Obscuritatemmortumbm, licencia CC BY-SA 3.0. Encuadre visual adaptado con CSS; atribución y licencia enlazadas en portada. No se redistribuye una copia de la fotografía. Datos meteorológicos de Open-Meteo, CC BY 4.0. Icono SVG original. Mapa opcional con Leaflet 1.9.4 (BSD-2-Clause, https://leafletjs.com/) y cartografía OpenStreetMap con atribución visible; requiere conexión.

## Archivos

`data.js`: ruta y contenido. `places.js`: alternativas de pernocta y bienes UNESCO. `app.js`: interacción, guardado y meteorología. `styles.css`: estilos y versión imprimible. `sw.js`: caché local. `manifest.webmanifest` e `icon.svg`: acceso desde pantalla de inicio.

## Comprobaciones realizadas

Sintaxis de los tres scripts; carga HTTP local; búsqueda de destinos; marcado de visitas y persistencia tras recargar; suma y guardado del presupuesto; consulta real de Open-Meteo; vista móvil de 390 px sin desbordamiento horizontal; carga del mapa. Las funciones de importación e impresión están implementadas, sin una prueba de impresión física.

## Actualización: alternativas y Patrimonio Mundial

32 lugares distintos de pernocta, repartidos en 13 grupos (dos o tres opciones por destino; algunas bases regionales aparecen en varios grupos). Incluye los destinos de paso y Remich. Las fichas describen control de acceso acreditado, apertura publicada para invierno/Navidad, servicios, llegada, uso familiar y condiciones pendientes. No se garantiza seguridad absoluta ni disponibilidad. Se excluyen áreas de servicio de autopista y campings con cierre de invierno conocido. Riom y Châtel-Guyon sustituyen la dependencia de Les Pistes para la llegada tardía.

UNESCO: cinco destinos previstos con bienes inscritos y ocho oportunidades opcionales, con ficha oficial, contexto del corredor y propuesta familiar. La distinción se atribuye al bien concreto. Filtro en la guía, marcas doradas del mapa y capa opcional de cercanías. No se ha recalculado cada desvío ni confirmado una estación de combustible compatible con el vehículo; los enlaces permiten comprobarlo.

Verificación de esta actualización: integridad de los 13 grupos y mínimo de dos opciones distintas, filtro de cinco destinos UNESCO, ocho fichas opcionales, selector de pernoctas, 22 marcadores del mapa con la capa activada y 14 sin ella; vista móvil de 390 px sin desbordamiento. Fuentes por ficha, consultadas el 10/12/2026.


## Actualización: tiempo visual y lluvia por horas

Iconos SVG originales para sol, nubes y claros, cubierto, niebla, llovizna, lluvia, lluvia engelante, nieve y tormentas, según códigos WMO. Temperaturas máxima y mínima identificadas. Cada destino previsto muestra una gráfica de probabilidad de precipitación de 0 a 100 % para las 24 horas de su fecha de visita. Selector táctil y de teclado con probabilidad y cantidad en mm del tramo elegido. Los mm incluyen el equivalente en agua de la nieve. Los registros horarios de Open-Meteo corresponden al final de cada tramo: 12–13 h utiliza 13:00; 23–24 h utiliza la medianoche siguiente.

Sin bibliotecas adicionales. Se conserva la última consulta y su detalle horario para lectura offline. Las consultas antiguas sin horas invitan a actualizar; los valores nulos y las fechas fuera del horizonte se muestran sin dato, nunca como cero. Curva azul con área sombreada; los huecos sin datos no se interpolan. Carga automática al entrar en la sección si no hay una consulta horaria reciente (30 minutos), y actualización manual disponible. Caché de archivos actualizada a v5. Documentación de las variables: https://open-meteo.com/en/docs.

## PWA instalable y uso sin conexión

La guía incluye manifiesto con identidad y alcance propios de este repositorio (no controla otras webs de yosulin.github.io), iconos PNG de 192 y 512 px, icono maskable e icono Apple de 180 px, modo standalone y accesos rápidos. Botón «Instalar guía» con beforeinstallprompt cuando el navegador lo permite e instrucciones para Safari/iOS, Android y escritorio como alternativa. La instalación siempre la confirma el usuario.

El panel de inicio muestra el estado de conexión y comprueba la descarga de todos los archivos de la guía mediante un mensaje al service worker. Se confirma «Guía lista sin conexión» solo cuando están en caché HTML, estilos, scripts, datos, manifiesto e iconos. Las listas, visitas y presupuesto siguen en localStorage. La última consulta del tiempo se conserva con sus 24 horas y fecha, sin pedir red si el navegador indica que está offline.

El service worker v6 usa caché por versión y prefijo propio. Precachea la guía completa durante la instalación (fallo de cualquier archivo impide activar esa versión), sirve recursos locales desde caché y prueba la red para HTML con límite de 3,5 s y respaldo local. Solo procesa el alcance /navidad-sobre-ruedas-2026/. No elimina las cachés de otras aplicaciones.

Antes de viajar, abrir la aplicación instalada con conexión y esperar al indicador de descarga; consultar también el tiempo. Foto de portada, mapa geográfico, nuevas previsiones y enlaces externos requieren internet. El esquema de la ruta y todas las fichas funcionan offline. El navegador puede liberar los datos del dispositivo; se conserva la exportación manual de listas.

Verificación de PWA: manifiesto y dimensiones de PNG; precaché completo; apertura de HTML y todos los recursos con red simulada desconectada; reparación de archivos ausentes; fallo de instalación parcial; respaldo ante red lenta; aislamiento de alcance y conservación de cachés de otras apps; estados de instalación y descarga. La instalación física en iPhone/Android requiere confirmación en el propio dispositivo.
