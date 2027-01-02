# dsh-store-replenish

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Sugerencias de reposición tienda-SKU, planes de reposición por tienda y exportaciones CSV seguras frente a fórmulas desde archivos locales.

![dsh-store-replenish tool card](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## Descripción general

`dsh-store-replenish` es un complemento local de DeepSeek Harness (DSH) para cadenas minoristas y equipos de inventario multitienda. Lee un CSV de ventas e inventario tienda-SKU de 10 columnas, calcula cantidades de reposición redondeadas al MOQ, señala riesgos de rotura de stock y rotación lenta, agrega planes por tienda según urgencia y exporta un CSV estandarizado de 13 columnas.

## Inicio rápido

### 1. Instala el complemento

```bash
dsh plugin add dsh-store-replenish
```

### 2. Ejecuta con el ejemplo incluido

Pide a DeepSeek Harness en el chat:

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

El complemento lee `samples/quickstart/input/store-replenish.csv`, señala riesgos de rotura de stock y exporta el CSV de reposición a `$DSH_HOME/dsh-store-replenish/exports/`.

![dsh-store-replenish quickstart example](docs/assets/quickstart.png)

## Capacidades principales

- **Cálculo determinista de reposición**: `replenish_suggest` calcula `target = avg_daily * (cycle_days + safety_days)`, resta `stock_qty + in_transit` y redondea hacia arriba a un múltiplo entero de `moq`.
- **Marcas de riesgo de inventario**: Etiqueta automáticamente `stockout_now`, `stockout_risk` y `slow_moving` (>60 días de cobertura de stock).
- **Planes de tienda ordenados por prioridad**: `replenish_plan` agrega por tienda y ordena por `stockout_now` → `stockout_risk` → valor de reposición → nombre de tienda.
- **Exportación CSV segura frente a fórmulas**: `replenish_export` escribe un CSV fijo de 13 columnas (`include_zero` por defecto `false`), neutraliza prefijos de fórmulas de hojas de cálculo y devuelve un resumen `sha256`.

## Cómo funciona

Con cero dependencias de ejecución y funcionamiento completamente sin conexión, el complemento analiza un CSV de 10 columnas (aceptando tanto encabezados en inglés como alias en chino), calcula brechas por SKU y etiquetas de riesgo, agrega totales por tienda y escribe exportaciones CSV validadas en el directorio local de exportaciones.

![dsh-store-replenish workflow](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Nivel de riesgo | Propósito |
|---|---|---|
| `replenish_suggest` | R0 (Solo lectura) | Calcula cantidades de reposición y marcas de riesgo por SKU para un `window_days` dado |
| `replenish_plan` | R0 (Solo lectura) | Agrega pedidos de reposición por tienda ordenados por urgencia de rotura de stock y valor |
| `replenish_export` | R1 (Escritura local) | Exporta un CSV fijo de 13 columnas al directorio local de exportación y devuelve su `sha256` |

Consulta [docs/configuration.md](docs/configuration.md) para ver esquemas CSV completos, fórmulas y códigos de error.

## Configuración

Funciona listo para usar sin archivo de configuración. Establece `DSH_STORE_REPLENISH_HOME` para anular la raíz de exportación predeterminada (`$DSH_HOME/dsh-store-replenish`). Todos los detalles están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo sin conexión**: No realiza solicitudes de red ni se conecta a APIs externas de ERP/POS.
- **Límite de tamaño de entrada**: Se admiten archivos CSV de hasta **20 MB**.
- **Confinamiento de rutas y seguridad CSV**: Las exportaciones están restringidas a `$DSH_HOME/dsh-store-replenish/exports/` con neutralización de fórmulas de hojas de cálculo.
- **Validación fail-fast**: Las cantidades no válidas (`E_REPL_QTY`), filas mal formadas (`E_REPL_CSV_ROW`), archivos vacíos (`E_REPL_EMPTY`) y rutas no válidas (`E_REPL_PATH_INVALID`) fallan de inmediato.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Cero dependencias de ejecución
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,947** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-store-replenish); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Ajusta `window_days` (`1–3650`, predeterminado `30`) para comparar picos promocionales frente a la demanda estable.
- Pasa `include_zero: true` a `replenish_export` cuando necesites una instantánea completa de SKUs que incluya filas con pedido cero.
- Integra los CSV exportados directamente en sistemas posteriores de pedidos o aprobación.

## Preguntas frecuentes

**P: ¿Se admiten encabezados de columna CSV en chino?**
R: Sí. Las 10 columnas obligatorias admiten tanto encabezados estándar en inglés como alias en chino (consulta [docs/configuration.md](docs/configuration.md)).

**P: ¿Por qué los precios unitarios se almacenan en centavos (`unit_price_cents`)?**
R: Los centavos enteros evitan desviaciones de redondeo de punto flotante en los totales por tienda.

**P: ¿Por qué los SKUs con reposición cero se omiten en el CSV exportado?**
R: `include_zero` tiene como valor predeterminado `false`; establece `include_zero: true` para incluir todos los SKUs.

## Ecosistema e interoperabilidad

- Se combina con [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) para normalizar hojas de cálculo operativas multiformato antes de calcular la reposición por tienda.
- Explora los 99 complementos PerryLink DSH en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

`pnpm run check` ejecuta `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`.

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
