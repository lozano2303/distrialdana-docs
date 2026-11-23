# Glosario — Plataforma Distrialdana

> Qué significa cada término en este proyecto. Si dos personas entienden distinto una palabra, el sistema termina con errores.
>
> Los términos salen del prototipo de la fase 1 y del modelo de Security. Lo que falta confirmar con la empresa va marcado **(por confirmar)**.
> Los nombres del modelo de datos (en inglés) se definen en `06-data`; aquí solo va el significado.

---

## Empresa y cobertura

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| Agencia | Sede de la distribuidora que atiende una zona: Palermo (sede principal), Florencia, Ibagué y Puerto Asís | Sede | |
| Municipio de cobertura | Municipio al que la distribuidora le vende y entrega | | Cada uno lo atiende una agencia (por confirmar). Vive en Ubicaciones |
| ERP | Sistema de gestión que la empresa ya usa. De él salen los productos, los clientes y las ventas | Sistema | La plataforma lee sus datos; no lo reemplaza |
| Fase 1 | Prototipo web estático, sin backend, que está en revisión por la gerencia | Prototipo | |
| Fase 2 | Plataforma real que documenta este repositorio | | Aprobación (por confirmar) |

---

## Catálogo

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| Aliado | Fabricante o casa comercial cuyos productos distribuye la empresa. El catálogo se organiza por aliado | | Si todo aliado es también proveedor en las órdenes de compra (por confirmar) |
| Línea | Primer nivel del catálogo: confitería, comida o aseo | | En el sitio del prototipo las líneas se muestran como "categorías" |
| Categoría | Grupo de productos dentro de una línea. Ejemplos: chicles, cremas dentales, especias | | |
| Segmento | Nivel entre la categoría y la marca | | Qué agrupa exactamente y ejemplos (por confirmar) |
| Marca | Nombre comercial con el que se vende un producto. Un aliado puede tener varias marcas | | |
| Producto | Artículo del catálogo, con sus presentaciones | | |
| Presentación | Variante de un producto según su empaque o tamaño. Ejemplo: bolsa de 100 unidades | Variante | Cada presentación tiene su propia referencia |
| Referencia | Código con el que el ERP identifica una presentación | Código | |
| Caja | Unidad de venta al por mayor. El stock y el precio se manejan por caja | Embalaje | Cuántas unidades trae cada caja depende de la presentación |
| Nombre del ERP | Nombre abreviado con el que el ERP registra el producto. Ejemplo ficticio: "C/D MARCA X 75ML" | | Poco legible para el cliente |
| Nombre comercial | Nombre legible que se muestra en la plataforma. Ejemplo ficticio: "Crema dental Marca X 75 ml" | | De dónde sale (por confirmar) |
| Catálogo para asesores | Versión del catálogo para mostrar en tablet, **sin precios**, solo para asesores comerciales y mercaderistas | | Reemplaza las presentaciones de PowerPoint |
| Catálogo sin conexión | Copia del catálogo para asesores guardada en el dispositivo, para verla sin internet | Descarga | Después de la primera descarga, "Actualizar" baja solo lo que cambió |

---

## Cotizaciones

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| Cliente | Negocio que le compra a la distribuidora, como una tienda o un supermercado | Tendero | Rol `customer` |
| Asesor comercial | Vendedor de la distribuidora que atiende a los clientes y responde las cotizaciones | Asesor, vendedor | Rol `sales_advisor` |
| Carrito de cotización | Lista de productos y cantidades que arma el cliente antes de pedir precios | Carrito | No es un pedido. Exige iniciar sesión |
| Reserva de stock | Cajas apartadas para un cliente. En el carrito vencen tras 5 minutos sin cambios; al solicitar la cotización pasan a **en revisión** y siguen apartadas hasta que la cotización termine | Reserva | Se libera si la cotización se cancela, se devuelve al carrito o pasan 2 horas en horario laboral sin atenderla |
| Horario laboral | Horas en que corren los plazos del asesor | Horario | Referencia: de 7:30 a. m. a 11:30 a. m. y de 1:30 p. m. a 5:00 p. m. (por confirmar el de los asesores) |
| Contador de abuso | Cancelaciones de un cliente por posible orden falsa | — | Al llegar al límite se le suspenden las reservas (por confirmar el límite) |
| Chat de la cotización | Conversación en tiempo real entre el cliente y el asesor dentro de una cotización | Chat | Tiene opciones rápidas además del texto libre |
| Solicitud de cotización | Carrito que el cliente envía al asesor para que le ponga precios | Solicitud | |
| Cotización | Respuesta del asesor a una solicitud, con precios | | El cliente puede confirmarla, ajustarla o cancelarla |
| Tomar una cotización | Quedarse con una solicitud: el primer asesor de la agencia que la toma la atiende | | A los demás les desaparece de pendientes |
| Cotizada | Estado de una cotización que ya tiene precios y espera que el cliente la confirme | | Vence a las 2 horas en horario laboral sin respuesta |
| Pedido | Cotización que el cliente confirmó, con forma de pago y entrega | | No existe pedido sin cotización |
| Alistamiento | Separación de la mercancía de un pedido en la bodega | | Desde aquí el pedido ya no se cancela (propuesta, por confirmar) |
| Rechazado en la entrega | Estado de un pedido que el cliente no recibió al llegar la mercancía | Devolución en entrega | Lleva motivo obligatorio (propuesta, por confirmar) |
| Forma de pago | Cómo pagará el cliente un pedido | | Si se cobra en línea (por confirmar) |
| Web del cliente | Parte de la web donde el cliente ve el catálogo, arma el carrito, sigue sus cotizaciones y chatea con el asesor | App del tendero (nombre en el prototipo) | En la fase 2 es web, no una app instalable |
| App de campo | App instalable para mercaderistas y asesores, con el catálogo sin internet, "Mi ruta" y la planilla | App | Se reparte solo al personal, sin tienda |

---

## Mercadeo

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| Mercaderista | Persona de campo que visita a los clientes según su ruta | | Rol `merchandiser` |
| Coordinador de mercadeo | Persona que arma las rutas y el calendario de visitas y recibe las planillas | Coordinador | Si es rol nuevo o permiso (por confirmar) |
| Ruta | Lista de clientes que visita un mercaderista | | |
| Ciclo | Periodo de dos semanas en que se repiten las rutas: semana 1 y semana 2 | | |
| Visita | Paso de un mercaderista por un cliente en una fecha | | Qué hace en la visita (por confirmar) |
| Calendario de visitas | Plan del mes con las visitas de cada mercaderista, teniendo en cuenta los festivos de Colombia | | |
| Planilla de visitas | Hoja impresa donde los clientes firman en papel las visitas recibidas | Planilla | Es un formato interno de la empresa |
| Recepción | Registro de que la planilla firmada llegó de vuelta | | |

---

## Órdenes de compra

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| Proveedor | Empresa a la que la distribuidora le compra productos o servicios | | |
| Orden de compra | Documento con el que la distribuidora le pide productos o servicios a un proveedor para su propia operación: es un **gasto de la empresa** (por ejemplo un servicio, un insumo o un arreglo), no la compra de la mercancía que revende (por confirmar, [Q-046](../15-project-control/open-questions.md#q-046)) | Orden de compra y/o servicios, OC | Código: Una o dos iniciales de quien la elabora, año en dos dígitos y un consecutivo de cuatro dígitos, único por año para todas las órdenes. Ejemplo ficticio: AB-26-0012, luego A-26-0013. Hoy la empresa usa solo año y consecutivo (yy-xxxx); las iniciales son nuevas |
| Aprobación electrónica | Firma de una orden de compra sin imagen: quién, cuándo y la huella del contenido, con la contraseña confirmada otra vez | Firma | No se guarda ninguna firma dibujada |
| Código de verificación | Código impreso en el PDF de una orden firmada para comprobar que no cambió | | Solo vale para esa orden |
| Tesorería | Área que recibe por correo las órdenes aprobadas para pagarlas | | Rol `treasury`. El correo sale en el momento de la firma, a una dirección configurable que no va en este repositorio |
| Aprobador | Persona que firma las órdenes de compra para autorizarlas | Firmante | Si es rol nuevo o permiso (por confirmar) |
| Firma | Autorización de una orden por el aprobador | | Se pueden firmar varias a la vez |
| Orden recurrente | Orden que se repite cada mes con el mismo proveedor | Recurrente | Necesita aprobación mes a mes |
| Aprobación mensual | Visto bueno del mes para cada orden recurrente | | |

---

## Atención al cliente y datos personales

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| PQRSF | Peticiones, quejas, reclamos, sugerencias y felicitaciones que un cliente o un tercero le envía a la empresa | | Pide datos personales: aplica la Ley 1581 |
| Trabaje con nosotros | Formulario para postularse a un empleo, con hoja de vida | | Pide datos personales: aplica la Ley 1581 |
| Habeas data | Derecho de las personas a conocer, actualizar y rectificar sus datos personales (Ley 1581 de 2012) | Protección de datos | Ver [security-rules.md](../00-governance/security-rules.md) |
| Política de tratamiento de datos | Documento legal que explica cómo la empresa usa los datos personales; cada usuario debe aceptarlo | | Tiene versiones |

---

## Servicios compartidos

| Término | Definición | Sinónimos | Notas |
|---------|------------|-----------|-------|
| Notificación | Aviso para un usuario sobre algo que le concierne | Aviso | Llega dentro de la plataforma (`in_app`) y, si aplica, por correo (`email`) |
| Versión de archivo | Cada contenido que ha tenido una imagen o un documento | Versión | Reemplazar un archivo no borra la versión anterior |
| Registro de cambios de archivos | Historial de quién creó, reemplazó o eliminó cada archivo, y cuándo | | Sirve para auditoría |

---

## Cómo agregar un término

1. Ubicarlo en la sección que corresponde, o crear una sección nueva si no encaja.
2. Escribir la definición **en el contexto de este proyecto**, no la del diccionario.
3. Si el dato no está confirmado, marcarlo **(por confirmar)**.
4. Anotar el cambio en el [CHANGELOG](./CHANGELOG.md).
