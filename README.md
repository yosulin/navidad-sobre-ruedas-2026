# Navidad sobre ruedas 2026

Guía familiar para el viaje en autocaravana del 12 al 20 de diciembre de 2026. La navegación por destinos sustituye a la página larga tras la revisión y aprobación del prototipo local. Web estática, sin compilación, publicada desde main en GitHub Pages.

## Navegación

Panel general con destino actual y siguientes paradas. Carrusel por destinos con «Estoy aquí» y «Visitado, continuar». Los destinos anteriores se apartan sin marcarlos como visitados; el filtro permite recuperar anteriores y completados. Fechas orientativas editables, notas locales, visitas, información fotográfica, alternativas de pernocta y elección de base sin realizar reservas. Preparativos, listas y presupuesto conservan el contenido existente.

Cada destino compara cuatro fechas: visita prevista, hoy, mañana y pasado mañana (hora de Madrid). Las gráficas horarias muestran probabilidad de precipitación y cantidad prevista en mm; no se fabrican datos fuera del horizonte disponible. Open-Meteo marca los acumulados al final del tramo: 12–13 h usa 13:00; 23–24 h usa la medianoche siguiente. Se incluye una consulta real inicial y se conserva la última actualización manual. Navegar no dispara consultas meteorológicas.

## Datos personales y compatibilidad

El estado se guarda en navidad-2026-etapas-v1. Al abrir por primera vez se recuperan las visitas, listas y presupuesto de navidad-2026-v1, sin borrar el original. También se aceptan copias JSON del prototipo (kind navidad-etapas, version 1) y copias antiguas de listas (version 1). La importación valida identificadores, fechas, bases de pernocta y valores. No hay sincronización entre dispositivos. Los documentos privados y números de reservas quedan fuera del repositorio.

## PWA y funcionamiento sin conexión

Manifiesto con alcance exclusivo de /navidad-sobre-ruedas-2026/, identidad estable, modo standalone e iconos PNG de 192/512, maskable 512 y Apple 180. La instalación la confirma el usuario; se incluyen instrucciones para Safari, Android y escritorio.

El service worker v8 descarga HTML, CSS, scripts, datos, previsión inicial, iconos y portada antes de activar la versión. El indicador «Guía lista sin conexión» verifica todos los recursos. Se usa caché local para los archivos; navegación con respaldo local y límite de 3,5 s ante mala conexión. Se reparan descargas incompletas y solo se eliminan cachés de esta aplicación. El mapa y las webs externas necesitan conexión. No se descargan masivamente teselas de mapas. Los navegadores pueden liberar datos; se mantiene la exportación de listas y notas.

Antes de viajar, abrir la app instalada con internet y esperar al indicador de descarga. La última previsión conserva su fecha de consulta. Los enlaces antiguos #ruta, #guia, #tiempo, #dormir y #city-ID siguen abriendo una vista equivalente; las vistas nuevas usan #destino/ID/pestaña.

## Contenido y fuentes

Se conserva la ruta, las 32 alternativas de pernocta en 13 grupos y las fichas UNESCO de data.js y places.js. Las distancias son orientativas. No se garantizan plazas, vigilancia o servicios; las condiciones por ficha se contrastaron el 10/12/2026 y deben revisarse con cada operador. No hay reservas hechas por la guía.

Portada: «Strasbourg - petite france.jpg», Obscuritatemmortumbm, Wikimedia Commons, CC BY-SA 3.0. Copia local reducida a 1280 × 720 y convertida a WebP bajo la misma licencia; crédito en portada y assets/PHOTO-CREDIT.txt. Origen: https://commons.wikimedia.org/wiki/File:Strasbourg_-_petite_france.jpg. Datos de Open-Meteo (CC BY 4.0): https://open-meteo.com/en/docs. Iconos de la aplicación y del tiempo originales.

## Archivos

index.html y styles.css: interfaz. app.js: navegación, estado y meteorología. data.js y places.js: contenido. forecast.js: previsión real inicial con fecha de consulta. pwa.js: instalación y comprobación de descarga. sw.js: caché offline. manifest.webmanifest, icon.svg, icons/: instalación. assets/: portada y atribución.

Verificación de esta versión: migración de visitas/listas/presupuesto sin borrar el original; importación validada; navegación por paradas y marcadores antiguos; cuatro fechas y 24 horas por destino; precaché completo, apertura sin red simulada y reparación de descargas; activación PWA y confirmación de descarga en navegador. Prototipo aprobado comprobado en escritorio y 390/320 px.
