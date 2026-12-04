# Medicion de Discover Mexico

## Instalacion y alcance

Solo Discover carga `GTM-K45KXVZR`, con `next/script` despues de la hidratacion y
el iframe noscript al inicio del body. El cargador tiene una guarda por documento;
las navegaciones internas no reinstalan GTM. No se instalo otra biblioteca ni se
agrego una etiqueta directa de GA4 o Ads. No hay cambios en la web mexicana.

Antes de la implementacion, las dos homes publicas no incluian GTM/GA4/Ads en su
HTML. El JavaScript publicado de este contenedor si contiene un destino Ads:
`AW-18562613894`. No se encontro un ID GA4 en ese recurso publico. Esto no sustituye
una auditoria de la cuenta ni confirma la propiedad de ese destino.

## Ajustes de privacidad del destino de Google

La versión publicada desactiva los datos proporcionados por el usuario y la
detección automática de formularios, clics de salida e historial. Estos son los
ajustes que conviene comprobar al revisar el destino o incorporar otro flujo.

1. Google Ads > Herramientas > Gestor de datos > Etiqueta de Google > Gestionar.
2. Verificar el destino `AW-18562613894` y abrir Mostrar todo, si hace falta.
3. Desactivar Permitir funciones de datos proporcionados por los usuarios,
   incluyendo su deteccion automatica. Guardar y publicar si corresponde.
4. En Gestionar deteccion automatica de eventos, desactivar formularios, enlaces
   salientes e historial/page views automaticos. No usar sus URLs o textos como
   sustitutos de los eventos controlados de esta aplicacion.
5. Si se configura GA4, desactivar tambien la recogida automatica equivalente
   (formularios, outbound, busqueda interna y cambios de historial). El page_view
   inicial automatico debe estar desactivado: `send_page_view=false`.

No usar conversiones mejoradas, deteccion de datos de formularios, user_data,
User-ID ni variables DOM con datos de clientes en esta implementacion.

## Eventos y significado

| Evento | Momento | Conversion principal |
| --- | --- | --- |
| page_view | Visita de una pagina conocida, inicial, SPA, idioma o Back/Forward | No |
| view_package | Visita de una de las seis URLs de paquete | No |
| select_package | Activacion de enlace de paquete/cotizacion; no cambio de idioma | No |
| whatsapp_click | Activación de un enlace de WhatsApp | No |
| email_click | Activación de un enlace de correo | No |
| instagram_click | Activación de un enlace de Instagram | No |
| facebook_click | Activación de un enlace de Facebook | No |
| quote_request_validated | Acuse valido del formulario de contacto o de la API anterior | No |
| quote_request_received | Resend acepta el correo del formulario o la API anterior confirma recepcion | No |
| generate_lead | Evento de la API anterior para entrega confirmada | No |
| discover_lead_submitted | En «Plan your trip», el servidor devuelve HTTP 202 con ok true y un identificador válido después de que Resend acepta la solicitud | Sí |

El evento de Ads aplica a `/en/tailor-made-trips` y `/es/viajes-personalizados`.
La conversión representa la recepción de la solicitud. La entrega al buzón tiene
su propio estado. Los formularios de contacto general y de las fichas conservan
sus eventos operativos, y quedan fuera de esta acción de Ads.

El servidor devuelve un identificador opaco y estable para cada mensaje aceptado.
El navegador deduplica el evento en memoria y Google Ads usa el mismo valor como
ID de transacción para deduplicar la acción. Un intento fallido puede reintentarse
con la misma clave de idempotencia. La validación, los errores y los clics quedan
fuera de la conversión.

## Datos permitidos

Todos los eventos propios llevan `measurement_source=discover_app`. Campos:

- `page_path`, `source_page`, `page_location`, `page_referrer`, `page_title`, `page_type`.
- `language`: idioma de pagina en/es, no inferido por nacionalidad.
- `package_id`, `package_name`: solamente del catalogo aprobado.
- `destination`, `destinations`, `journey_id`: slugs conocidos del catalogo.
- `target_page`, `interaction_location`, `office`, `request_state`, `delivery_status`.
- `lead_transaction_id`, 32 caracteres hexadecimales. Se usa como ID de
  transacción de Ads únicamente en `discover_lead_submitted`. Excluirlo de GA4.

Los campos no aplicables se mandan como null para limpiar contexto anterior en
GTM. Las URLs no incluyen query ni fragmento; las rutas desconocidas se convierten
en /en/404, /es/404 o /404 sin transmitir el texto desconocido. Referencias externas
se limitan al origen. Nunca se envian formularios, email, nombre, telefono, pais
de residencia, fechas, edades, comentarios, requestId, URL/mensaje de WhatsApp,
Idempotency-Key, ni hashes de contacto. Los titulos tambien provienen del catalogo,
no de texto arbitrario del DOM. No enviar Click URL ni Page URL sin sanear.

## Consentimiento

Antes del contenedor se establecen analytics_storage, ad_storage, ad_user_data y
ad_personalization como denied. Se desactivan senales Google/personalizacion y
se activa ads_data_redaction. La casilla de la solicitud NO es consentimiento
para publicidad/analytics y no cambia esos valores.

No se agrego un banner ni se invento una eleccion de consentimiento. Configurar
una CMP aprobada mediante la plantilla de consentimiento de GTM, y comprobar sus
actualizaciones y las comprobaciones adicionales de cada etiqueta. No conceder
ad_user_data ni habilitar recoleccion automatica como parte de esta tarea.
Denied no equivale a ausencia de red: el modo avanzado puede enviar pings sin
cookies. Si se requiere bloqueo completo hasta consentimiento, usar controles
adicionales/modo basico en las etiquetas. No se afirma cumplimiento legal completo.

## Configurar la conversión en GTM y Google Ads

La versión publicada 3 de `GTM-K45KXVZR` contiene **Google Ads | Discover lead
confirmado**. La etiqueta de la acción web «Enviar formulario de clientes
potenciales (1)» se cotejó en Google Ads. El cuarto carácter es una ele minúscula.
El etiquetado automático está habilitado en Ads y la etiqueta de conversión
publicada tiene habilitada la vinculación de conversiones. La etiqueta base
`AW-18562613894` se activa al inicializar todas las páginas.

Tag Assistant registró una sola activación y el hit de la acción en el formulario
publicado después de un envío de prueba aceptado. Un rechazo del servidor dejó la
etiqueta sin activar. La atribución de un clic publicitario real sigue pendiente
de comprobarse en los informes de Google Ads.

1. Abre `GTM-K45KXVZR` en Tag Manager y busca la etiqueta con ID
   `18562613894` y etiqueta de conversión `rFrlCJu57cQdEIaFrJNF`. Si existe,
   edítala. Si falta, créala en el mismo contenedor. Reutiliza la etiqueta de
   Google que apunta a `AW-18562613894`.
2. En **Variables > Nueva > Variable de capa de datos**, crea tres variables de
   versión 2 con nombres de campo exactos `measurement_source`, `page_type` y
   `lead_transaction_id`. Habilita la variable integrada **Page Hostname**.
3. En **Activadores > Nuevo > Evento personalizado**, pon
   `discover_lead_submitted` como nombre exacto del evento, con la opción de
   expresión regular del nombre desactivada. Selecciona **Algunos eventos
   personalizados** y aplica las cuatro condiciones siguientes.

   | Variable | Operador | Valor |
   | --- | --- | --- |
   | Page Hostname | es igual a | `discover.deviaje.mx` |
   | measurement_source | es igual a | `discover_app` |
   | page_type | es igual a | `plan` |
   | lead_transaction_id | coincide con la expresión regular | `^[a-f0-9]{32}$` |

4. En **Etiquetas > Seguimiento de conversiones de Google Ads**, configura los
   siguientes campos y asigna únicamente el activador del paso anterior para
   Discover. Si la etiqueta también atiende otros sitios, conserva sus
   activadores fuera de Discover y excluye Discover de las reglas genéricas.

   | Campo | Valor |
   | --- | --- |
   | ID de conversión | `18562613894` |
   | Etiqueta de conversión | `rFrlCJu57cQdEIaFrJNF` |
   | Valor de conversión | `1` |
   | Código de moneda | `MXN` |
   | ID de transacción | Variable de capa de datos `lead_transaction_id` |
   | Opciones de activación de etiquetas | Una vez por evento |

5. En **Google Ads > Objetivos > Conversiones**, verifica la categoría **Enviar
   formulario de clientes potenciales**, el recuento **Una** y el estado de
   optimización previsto para esta acción. Conserva un solo origen para estas
   solicitudes. Excluye de esta acción los disparadores de formularios
   automáticos, `generate_lead`, `quote_request_*` y las importaciones
   paralelas de GA4. Mantén desactivadas las conversiones mejoradas y la detección
   de datos proporcionados por el usuario.
6. Para informar los clics en un flujo de GA4 ya autorizado, configura
   activadores de evento personalizado independientes con los nombres exactos
   `whatsapp_click`, `email_click`, `instagram_click` y `facebook_click`.
   Aplica `Page Hostname` y `measurement_source` del paso 3 y envía cada uno
   como evento GA4 con su mismo nombre. Usa solamente campos saneados como
   `page_path`, `language` e `interaction_location`. Déjalos fuera de la
   acción de solicitudes de Google Ads.

## Verificar atribución y publicar

- Comprueba el etiquetado automático en Google Ads y la carga de la etiqueta de
  Google en todas las páginas de entrada. Si esa etiqueta ya gestiona la
  vinculación de conversiones en todas las rutas, reutilízala. Si falta la
  cobertura, corrige la etiqueta existente o configura una sola etiqueta
  **Vinculación de conversiones** con activación **Todas las páginas**. El
  formulario usa el mismo dominio. La vinculación entre dominios requiere un
  flujo entre dominios que la justifique.
- La redirección de `/` a `/en` conserva los parámetros de atribución
  `gclid`, `gbraid`, `wbraid`, `dclid`, `gclsrc` y `_gl` válidos. El
  sitio delega el almacenamiento a Google según el consentimiento. En Vista
  previa y con consentimiento publicitario válido, comprueba el tratamiento de
  un identificador real desde un anuncio hasta la página del formulario. En el
  estado denegado, verifica que Google respete la configuración sin almacenamiento
  publicitario. Revisa los diagnósticos de Ads para confirmar la atribución real.
- En **Tag Manager > Vista previa**, conecta
  [«Plan your trip»](https://discover.deviaje.mx/en/tailor-made-trips). Antes de
  publicar, verifica en **Data Layer**, **Variables**, **Consent** y **Tags**
  que haya una sola carga de GTM y un evento con su ID tras un envío aceptado.
  Confirma que esa etiqueta se active solo una vez y que se mantenga sin activar
  con campos incompletos, errores o clics de contacto. Comprueba que el evento
  y la etiqueta excluyan datos personales. Repite en la ruta en español.
- Si pasan las verificaciones, usa **Enviar > Publicar** en el contenedor. Vuelve
  a conectar Tag Assistant al sitio publicado y revisa los diagnósticos de la
  acción en Ads. Usa datos ficticios para una solicitud de prueba coordinada.

## Pruebas locales

`npm test`, `npm run check`, `npm run build`.
Con preview local: `node tools/analytics-qa.mjs`.
Auditoria de privacidad con el contenedor publico:
`node tools/analytics-qa.mjs --real-container`.
Este ultimo carga solo JavaScript publico; intercepta los hits y no los entrega
a Google. No abre conversaciones reales ni envia mensajes o leads de prueba.

## Fuentes oficiales

- https://developers.google.com/tag-platform/tag-manager/datalayer
- https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications
- https://support.google.com/analytics/answer/6366371
- https://developers.google.com/tag-platform/security/guides/consent
- https://support.google.com/google-ads/answer/12131703?hl=es
- https://support.google.com/tagmanager/answer/6105160?hl=es
- https://support.google.com/tagmanager/answer/7549390?hl=es
- https://support.google.com/google-ads/answer/6386790?hl=es
- https://support.google.com/tagmanager/answer/6107056
