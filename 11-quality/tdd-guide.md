# Guía de TDD — Plataforma Distrialdana

> TDD no es sobre probar, es sobre **diseñar**. Escribir la prueba primero obliga a pensar cómo se usa algo antes de cómo se hace. El resultado es código más simple y más desacoplado, y un conjunto de pruebas que documenta cómo se comporta la plataforma.
>
> **Estado:** borrador. Adaptada de la guía de TuEvento a Java 25, JUnit y Spring, con ejemplos del dominio de Distrialdana. Los nombres de clases y paquetes son ilustrativos: se confirman al escribir el código.

---

## El ciclo rojo, verde, refactorizar

```
        ┌──────────────────────────────────────────────────────────┐
        ▼                                                          │
   ┌──────────┐                                                    │
   │  ROJO    │  Escribir la prueba más pequeña que pueda fallar.  │
   │          │  Todavía no se implementa nada.                    │
   └────┬─────┘  Debe fallar por la razón correcta.                │
        ▼                                                          │
   ┌──────────┐                                                    │
   │  VERDE   │  Escribir el MÍNIMO código para que pase.          │
   │          │  Sin buscar elegancia: solo que pase.              │
   └────┬─────┘                                                    │
        ▼                                                          │
   ┌──────────────┐                                                │
   │ REFACTORIZAR │  Mejorar el código sin cambiar lo que hace.    │
   │              │  Las pruebas siguen en verde.                  │
   └──────┬───────┘                                                │
          └────────────────────────────────────────────────────────┘
```

1. **Rojo:** la prueba falla. Confirma que la prueba es capaz de detectar el error.
2. **Verde:** la prueba pasa. El código hace lo mínimo necesario.
3. **Refactorizar:** el código queda limpio, sin duplicados y con buenos nombres.

---

## Los principios FIRST

| Letra | Principio | Qué significa |
|-------|-----------|---------------|
| **F** | Rápida (*Fast*) | Corre en milisegundos, no en segundos |
| **I** | Aislada (*Isolated*) | No depende de otras pruebas ni del orden en que corren |
| **R** | Repetible (*Repeatable*) | Da el mismo resultado siempre, en cualquier equipo, a cualquier hora |
| **S** | Se valida sola (*Self-validating*) | Pasa o falla, sin que alguien tenga que mirar el resultado |
| **T** | A tiempo (*Timely*) | Se escribe **antes** del código, no después |

En esta plataforma, la **R** tiene una trampa: los plazos dependen de la hora. Por eso el código nunca llama a `Instant.now()` directamente: recibe un `Clock` ([Probar el tiempo](#probar-el-tiempo)).

---

## Dobles de prueba

Cuando el dominio necesita colaboradores externos (repositorios, el reloj, el publicador de eventos), en las pruebas se reemplazan por dobles. No todos son iguales:

### 1. Dummy

No hace nada. Solo llena un parámetro que la prueba no usa.

```java
var dummyAuditor = (Auditor) action -> { };
var useCase = new SubmitCartUseCase(carts, quotes, events, clock, dummyAuditor);
```

### 2. Stub

Devuelve respuestas fijas. No verifica llamadas.

```java
class StubStockAvailability implements StockAvailability {
    @Override
    public int availableBoxes(PresentationId presentationId) {
        return 10; // Controla el escenario de la prueba
    }
}
```

### 3. Fake

Una implementación real pero simplificada, con estado. Es el doble preferido.

```java
class InMemoryQuoteRepository implements QuoteRepository {
    private final Map<QuoteId, Quote> store = new HashMap<>();

    @Override
    public void save(Quote quote) {
        store.put(quote.id(), quote);
    }

    @Override
    public Optional<Quote> findById(QuoteId id) {
        return Optional.ofNullable(store.get(id));
    }

    @Override
    public long countOpenBy(CustomerId customerId) {
        return store.values().stream()
                .filter(q -> q.customerId().equals(customerId) && q.isOpen())
                .count();
    }

    List<Quote> all() { // Para las aserciones
        return List.copyOf(store.values());
    }
}
```

### 4. Spy

Registra lo que recibe. Sirve para verificar que algo se llamó y con qué.

```java
class SpyDomainEvents implements DomainEvents {
    final List<Object> published = new ArrayList<>();

    @Override
    public void publish(Object event) {
        published.add(event);
    }
}

// En la prueba:
assertThat(events.published).singleElement().isInstanceOf(QuoteRequested.class);
```

### 5. Mock

Tiene expectativas programadas y falla si no se llama como se esperaba. Con Mockito:

```java
var quotes = mock(QuoteRepository.class);
when(quotes.countOpenBy(customerId)).thenReturn(2L);

// Después de la prueba:
verify(quotes, never()).save(any());
```

### Cuándo usar cada uno

| Doble | Cuándo |
|-------|--------|
| Dummy | El colaborador no importa en esta prueba |
| Stub | Se controla lo que devuelve un colaborador |
| Fake | Importa el comportamiento: guardar y luego buscar, contar, filtrar |
| Spy | Se verifica un efecto de salida, por ejemplo que se publicó un evento |
| Mock | Se verifica cómo se llamó a un colaborador |

**Preferencia:** Fake antes que Stub o Spy, y estos antes que Mock. Los mocks se rompen cuando se reorganiza el código por dentro aunque el comportamiento no cambie.

---

## Capas de un módulo

Los módulos del monolito ([ADR-001](../05-architecture/decisions/ADR-001-modular-monolith.md)) tienen dos formas por dentro ([ADR-018](../05-architecture/decisions/ADR-018-module-internal-structure.md)):

- **Hexagonal**, en los módulos con reglas: `quotes`, `catalog`, `purchasing`, `merchandising` y `erp_integration`. Esta guía usa esta forma, porque es donde TDD rinde más.
- **Capas simples** (`web/`, `service/` y `persistence/`), en los módulos que casi solo guardan y consultan. La lógica del servicio se prueba con pruebas unitarias o de integración según lo que haga, y la API igual que abajo.

```
quotes/
├── domain/           ← agregados, objetos de valor y reglas. Sin Spring ni base de datos
├── application/      ← casos de uso: orquestan el dominio y los puertos
├── infrastructure/   ← repositorios JPA, publicación de eventos, correo, almacén
└── api/              ← controladores REST y mensajes de tiempo real
```

| Capa | Prueba | Dobles | Herramienta |
|------|--------|--------|-------------|
| Dominio | Unitaria | Ninguno | JUnit + AssertJ |
| Aplicación | Unitaria | Fakes y Spies para los puertos | JUnit + AssertJ |
| Infraestructura | Integración | Ninguno: servicios reales en contenedores | Testcontainers |
| API | Contrato y permisos | La aplicación real con base en contenedor | MockMvc + validador OpenAPI |
| Módulo completo | Módulo | Los otros módulos simulados | Spring Modulith |

### Capa 1: dominio

Las pruebas más valiosas: prueban las reglas del negocio puras. **Sin mocks, sin base de datos, sin Spring.**

```java
class CartTest {

    private final Clock clock = Clock.fixed(Instant.parse("2026-03-02T13:00:00Z"), ZoneOffset.UTC);

    @Test
    void same_presentation_twice_adds_the_boxes() {
        var cart = Cart.empty(customerId);

        cart.add(presentation, BoxQuantity.of(3), clock);
        cart.add(presentation, BoxQuantity.of(2), clock);

        assertThat(cart.items()).singleElement()
                .extracting(CartItem::boxes).isEqualTo(BoxQuantity.of(5));
    }

    @Test
    void any_change_restarts_the_reservation_of_the_whole_cart() {
        var cart = Cart.empty(customerId);
        cart.add(presentationA, BoxQuantity.of(1), clock);

        var fourMinutesLater = Clock.offset(clock, Duration.ofMinutes(4));
        cart.add(presentationB, BoxQuantity.of(1), fourMinutesLater);

        assertThat(cart.reservationExpiresAt())
                .isEqualTo(fourMinutesLater.instant().plus(Duration.ofMinutes(5)));
    }

    @Test
    void an_empty_cart_cannot_be_submitted() {
        var cart = Cart.empty(customerId);

        assertThatThrownBy(cart::submit)
                .isInstanceOf(EmptyCartException.class);
    }
}
```

```java
class QuoteTest {

    @Test
    void only_a_priced_quote_can_be_confirmed() {
        var quote = aQuote().inReview().build();

        assertThatThrownBy(() -> quote.confirm(payment, delivery))
                .isInstanceOf(InvalidQuoteStateException.class);
    }

    @Test
    void cancelled_is_final() {
        var quote = aQuote().priced().build();
        quote.cancel(CancelReason.CUSTOMER_REQUEST);

        assertThatThrownBy(() -> quote.returnToCart())
                .isInstanceOf(InvalidQuoteStateException.class);
    }

    @Test
    void confirming_records_the_order_placed_event() {
        var quote = aQuote().priced().build();

        quote.confirm(payment, delivery);

        assertThat(quote.domainEvents()).singleElement().isInstanceOf(OrderPlaced.class);
    }
}
```

**Paso a paso de TDD:**
1. 🔴 Escribir `an_empty_cart_cannot_be_submitted`. Falla porque `Cart.submit` no existe.
2. 🟢 Implementar `submit` con la validación mínima.
3. ♻️ Mejorar el nombre de la excepción y su mensaje.

### Capa 2: aplicación

Prueban la orquestación. Fakes para los repositorios y Spies para los eventos.

```java
class SubmitCartUseCaseTest {

    private final InMemoryCartRepository carts = new InMemoryCartRepository();
    private final InMemoryQuoteRepository quotes = new InMemoryQuoteRepository();
    private final SpyDomainEvents events = new SpyDomainEvents();
    private final SubmitCartUseCase useCase = new SubmitCartUseCase(carts, quotes, events, clock);

    @Test
    void creates_the_quote_in_review_and_empties_the_cart() {
        carts.save(aCart().of(customerId).withItem(presentation, 3).build());

        var quoteId = useCase.submit(customerId);

        assertThat(quotes.findById(quoteId)).get()
                .extracting(Quote::status).isEqualTo(QuoteStatus.IN_REVIEW);
        assertThat(carts.of(customerId).items()).isEmpty();
    }

    @Test
    void publishes_quote_requested() {
        carts.save(aCart().of(customerId).withItem(presentation, 3).build());

        useCase.submit(customerId);

        assertThat(events.published).singleElement().isInstanceOf(QuoteRequested.class);
    }

    @Test
    void a_third_open_quote_is_rejected() {
        quotes.save(aQuote().of(customerId).inReview().build());
        quotes.save(aQuote().of(customerId).priced().build());
        carts.save(aCart().of(customerId).withItem(presentation, 1).build());

        assertThatThrownBy(() -> useCase.submit(customerId))
                .isInstanceOf(TooManyOpenQuotesException.class);
    }
}
```

### Capa 3: infraestructura

Prueban que los adaptadores funcionan con el servicio real. **La base es un PostgreSQL 18 real** en un contenedor, con las migraciones de Flyway aplicadas.

```java
@SpringBootTest
@Testcontainers
class StockReservationRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

    @Autowired StockReservations reservations;

    @Test
    void two_customers_cannot_reserve_the_last_box() throws Exception {
        givenAvailableBoxes(presentation, 1);

        var results = runConcurrently(
                () -> reservations.reserve(customerA, presentation, 1),
                () -> reservations.reserve(customerB, presentation, 1));

        assertThat(results).filteredOn(Result::succeeded).hasSize(1);
        assertThat(availableBoxes(presentation)).isZero();
    }
}
```

Esta prueba es la que protege `RNF-CON-01` y el bloqueo pesimista del [ADR-012](../05-architecture/decisions/ADR-012-stock-reservations.md). Solo se puede probar con la base real: un fake en memoria no tiene bloqueos de fila.

### Capa 4: API

Prueban que la respuesta real cumple el contrato de [07-api](../07-api/README.md) y que cada rol recibe lo que debe.

```java
@Test
void taking_a_quote_already_taken_answers_409_problem_details() throws Exception {
    var quoteId = givenQuoteTakenBy(advisorA);

    mockMvc.perform(post("/api/v1/quotes/{id}/take", quoteId).with(user(advisorB)))
            .andExpect(status().isConflict())
            .andExpect(openApi().isValid("07-quotes.yaml"))
            .andExpect(jsonPath("$.code").value("quote_already_taken"));
}
```

Las pruebas de permisos por rol no se escriben a mano una por una: se generan desde los `x-roles` de los contratos ([security-testing.md](./security-testing.md#matriz-de-permisos)).

### Módulo completo

Spring Modulith arranca un solo módulo y permite verificar los eventos que publica, sin levantar los demás:

```java
@ApplicationModuleTest
class QuotesModuleTest {

    @Test
    void confirming_publishes_order_placed(Scenario scenario) {
        var quoteId = givenPricedQuote();

        scenario.stimulate(() -> quotes.confirm(quoteId, payment, delivery))
                .andWaitForEventOfType(OrderPlaced.class)
                .matching(event -> event.quoteId().equals(quoteId))
                .toArrive();
    }
}
```

---

## Probar el tiempo

Los plazos son el corazón de las cotizaciones: 5 minutos de reserva, recordatorios a los 15 minutos y a la hora, vencimiento a las 2 horas, **contando solo el horario laboral** y sin festivos ([state-quote.md](../08-uml/diagrams/state-quote.md)).

```java
class BusinessHoursTest {

    // Horario de referencia: 7:30–11:30 y 13:30–17:00, hora de Colombia
    private final BusinessHours hours = BusinessHours.reference();

    @Test
    void a_request_at_11_00_expires_at_15_00_after_lunch() {
        var sent = colombia("2026-03-02T11:00");

        assertThat(hours.add(sent, Duration.ofHours(2)))
                .isEqualTo(colombia("2026-03-02T15:00"));
    }

    @Test
    void a_request_sent_at_night_starts_counting_next_morning() {
        var sent = colombia("2026-03-02T20:00");

        assertThat(hours.add(sent, Duration.ofMinutes(15)))
                .isEqualTo(colombia("2026-03-03T07:45"));
    }

    @Test
    void a_moved_holiday_does_not_count() {
        // 2026-03-23 es festivo trasladado al lunes
        var sent = colombia("2026-03-20T16:30");

        assertThat(hours.add(sent, Duration.ofHours(1)))
                .isEqualTo(colombia("2026-03-24T08:00"));
    }
}
```

- Las horas de referencia y los festivos de los ejemplos se confirman con el horario real de los asesores (por confirmar).
- El worker que vence reservas se prueba con un `Clock` adelantado, nunca esperando.

---

## TDD con objetos de valor

Son los más fáciles de probar con TDD. Buen lugar para empezar.

```java
// 🔴 Primero la prueba
class PurchaseOrderCodeTest {

    @Test
    void builds_initials_year_and_padded_sequence() {
        var code = PurchaseOrderCode.of(Initials.of("AB"), Year.of(2026), 12);

        assertThat(code.value()).isEqualTo("AB-26-0012");
    }

    @Test
    void past_9999_uses_five_digits() {
        assertThat(PurchaseOrderCode.of(Initials.of("A"), Year.of(2026), 10_000).value())
                .isEqualTo("A-26-10000");
    }

    @Test
    void rejects_more_than_two_initials() {
        assertThatThrownBy(() -> Initials.of("ABC"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void two_codes_with_the_same_value_are_equal() {
        assertThat(PurchaseOrderCode.parse("AB-26-0012"))
                .isEqualTo(PurchaseOrderCode.parse("AB-26-0012"));
    }
}
```

```java
// 🟢 Lo mínimo para que pasen
public record PurchaseOrderCode(String value) {

    private static final Pattern FORMAT = Pattern.compile("^[A-Z]{1,2}-[0-9]{2}-[0-9]{4,}$");

    public PurchaseOrderCode {
        if (!FORMAT.matcher(value).matches()) {
            throw new IllegalArgumentException("Código de orden inválido: " + value);
        }
    }

    public static PurchaseOrderCode of(Initials initials, Year year, int sequence) {
        return new PurchaseOrderCode("%s-%02d-%04d".formatted(initials.value(), year.getValue() % 100, sequence));
    }

    public static PurchaseOrderCode parse(String value) {
        return new PurchaseOrderCode(value);
    }
}
```

El formato es el mismo `CHECK` del modelo de datos ([09-purchasing.dbml](../06-data/models/09-purchasing.dbml)): la regla vive en el dominio y la base la vuelve a exigir.

---

## Cobertura

La cobertura es una señal, no la meta. Las metas por capa están en [testing-strategy.md](./testing-strategy.md#cobertura).

**Lo que la cobertura no dice:**
- Si las pruebas tienen sentido.
- Si se cubrieron los casos límite correctos: la última caja, el minuto 4:59 de la reserva, el festivo trasladado.
- Una prueba que recorre líneas sin aserciones da 100 % y no prueba nada.

---

## Orden de trabajo en una historia

1. **Pruebas del dominio** primero: agregados, objetos de valor, reglas.
2. **Implementar el dominio** hasta que pasen.
3. **Pruebas del caso de uso**, con Fakes para los puertos.
4. **Implementar el caso de uso.**
5. **Pruebas de integración** de los adaptadores nuevos.
6. **Implementar los adaptadores:** repositorio, publicación de eventos, controlador.
7. **Prueba de la API** contra su contrato, y revisar que la matriz de permisos cubra la ruta nueva.
8. **Refactorizar** en cualquier momento, siempre en verde.

---

## Herramientas

| Pieza | Herramienta |
|-------|-------------|
| Motor de pruebas | JUnit (Jupiter), la versión que trae Spring Boot |
| Aserciones | AssertJ |
| Mocks, cuando hagan falta | Mockito |
| Servicios reales | Testcontainers: PostgreSQL 18, RustFS y Mailpit |
| Módulos y eventos | Spring Modulith (`@ApplicationModuleTest`, `Scenario`) |
| Arquitectura | `ApplicationModules.verify()` o ArchUnit (por confirmar) |
| API | MockMvc, con un validador de OpenAPI |
| Cobertura | JaCoCo |
| Web | Vitest y Testing Library |
| App | jest-expo y Testing Library de React Native |

```powershell
./mvnw test
```

```powershell
./mvnw verify
```

`test` corre las unitarias. `verify` agrega las de integración, módulo, contrato y permisos, y el reporte de cobertura.
