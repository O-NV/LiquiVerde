# Plataforma de Retail Inteligente — Backend

Backend desarrollado en **NestJS**, encargado de:

- Integrar datos de **Open Food Facts** y **Open Food Prices**
- Normalizar y enriquecer información de productos
- Calcular un **puntaje de sostenibilidad** unificado (0–1)
- Ejecutar la **optimización multi-objetivo** (ahorro + sostenibilidad)
- Exponer APIs REST para ser consumidas por el frontend

La plataforma permite crear listas de compras más económicas y sostenibles.

---

# Tecnologías

- **NestJS**
- **TypeScript**
- **Axios**
- **Open Food Facts API**
- **Open Food Prices API**
- **Dynamic Programming (0/1 Knapsack)** para optimización

---

# Requisitos

- Node.js **v20.18.3**  
- npm **10.8.2**  

Para verificar:

```bash
node -v
npm -v
````

# Variables de Entorno
```bash
.env.example
```

# Instalación
```bash
git clone <URL_DEL_REPO>
cd backend
npm install
```

# Ejecutar en desarrollo
```bash
npm run start:dev
```

El backend se ejecutará en: http://localhost:3000

---------------------------------------------------

## Módulos principales:

### Products
- Obtiene datos desde OpenFoodFacts y OpenFoodPrices
- Normaliza ecoScore, nutriScore y NOVA
- Extrae advertencias
- Construye el DTO final para el frontend

### Sustainability
-Convierte letras A–E → puntajes numéricos
- Convierte NOVA (1–4) → puntajes
- Aplica peso configurable al ecoScore
- Calcula el score final ∈ [0, 1]

### Optimization
- Implementa mochila 0/1 con Dynamic Programming
- Permite dos modos:
- impacto ambiental
- impacto + ahorro
- Calcula métricas: ahorro absoluto/relativo e impacto delta
### Integrations
- Clientes para APIs externas
- Lógica de red y parsing

----------------------------
# Lógica de Optimización
La optimización del backend está basada en el **algoritmo clásico de la mochila 0/1 (0/1 Knapsack)**, adaptado al problema de seleccionar productos dentro de un presupuesto limitado.

### Comparación directa con la mochila clásica

| Problema de Mochila | Plataforma LiquiVerde |
|----------------------|----------------------------------|
| Capacidad máxima de la mochila | **Presupuesto del usuario** |
| Peso de cada objeto | **Precio de cada producto** |
| Valor del objeto | **Score (sostenibilidad y/o ahorro)** |

Como en la mochila clásica, cada unidad se modela como una decisión binaria:

- **1** → incluir la unidad del producto en la compra optimizada  
- **0** → no incluirla  

No se trabajan porcentajes ni cantidades fraccionadas: siempre es **incluir o no incluir** cada unidad disponible.

### Cómo se calcula el “valor” de cada unidad

El valor (beneficio) de cada unidad depende del **modo de optimización seleccionado**:

#### Modo 1: `IMPACT_ONLY`
Solo se considera la **sostenibilidad** del producto.

- Se ignora el precio como factor de decisión.
- El valor del ítem = `sustainabilityScore` (0–1).
- El algoritmo prioriza los productos más sostenibles dentro del presupuesto.

#### Modo 2: `IMPACT_AND_SAVINGS`
Combina **ahorro económico** + **sostenibilidad** en un único puntaje.

- Se calcula un *score económico* para saber qué tan barato es el producto.
- Se mezcla con el *score de sostenibilidad* mediante pesos configurables.
- Resultado: un valor compuesto usado por la mochila.

Esto permite equilibrar dos objetivos:
1. Aumentar el impacto positivo ambiental  
2. Reducir el costo total de la compra  


### Conversión a unidades 0/1

Si un producto tiene `quantity = 3`, internamente se descompone en:

- unidad 1 → decisión 1/0  
- unidad 2 → decisión 1/0  
- unidad 3 → decisión 1/0  

Esto permite que la optimización seleccione **parte** de las unidades si eso mejora el resultado final.

---

### Aplicación del algoritmo 0/1 Knapsack

Se construye una tabla `dp[i][w]` donde:

- `i` = unidades consideradas hasta ese punto  
- `w` = presupuesto disponible convertido a centavos  
- `dp[i][w]` = mejor valor alcanzado sin exceder ese presupuesto  

Para cada unidad, el algoritmo decide:

- **No incluirla** → conserva `dp[i - 1][w]`
- **Incluirla** (si el precio lo permite) → `value + dp[i - 1][w - price]`

La mejor de ambas opciones queda guardada.

---

### Reconstrucción de la solución (qué productos se eligen)

Al final se recorre la tabla `dp` desde la última celda hacia atrás:

- Si `dp[i][w]` es distinto a `dp[i - 1][w]`, significa que la unidad fue seleccionada.
- Se descuenta su precio y se continúa hacia atrás.
- Se acumulan las unidades seleccionadas por producto.

El resultado final indica **cuántas unidades elegir de cada producto**.

---

### Resultado de la Optimización

La respuesta incluye:

- **Unidades seleccionadas** por producto  
- **Costo total optimizado**  
- **Ahorro absoluto** y **porcentual**  
- **Impacto ambiental optimizado**  
- **Variación del impacto** (+ / –)  

El sistema garantiza:

- No exceder el presupuesto  
- Maximizar sostenibilidad (modo `IMPACT_ONLY`)  
- Maximizar sostenibilidad + ahorro (modo `IMPACT_AND_SAVINGS`)  

-------------------------------------------
## Lógica Sistema de Scoring de Sostenibilidad

El backend incluye un sistema propio para calcular un **puntaje único de sostenibilidad (0–1)** a partir de la información oficial entregada por Open Food Facts.  
Este puntaje unificado permite comparar productos de forma simple y usarlo como parte de la optimización.

### ¿Qué datos se consideran?
El sistema combina tres indicadores:

- **EcoScore (A–E):** impacto ambiental del producto  
- **NutriScore (A–E):** calidad nutricional  
- **NOVA (1–4):** nivel de procesamiento del alimento  

Cada uno se transforma internamente a un valor entre **0 y 1**, donde 1 es más sostenible/saludable.

### Lógica general del cálculo

1. Cada indicador se convierte a un puntaje numérico usando mapeos establecidos.  
2. El **EcoScore** recibe un peso mayor (configurable), porque es el indicador más directamente relacionado con sostenibilidad ambiental.  
3. Los puntajes convertidos se promedian para generar un único score final.  
4. El resultado se **clampa** entre 0 y 1 y se **redondea** a los decimales configurados.

### Objetivo

El objetivo del sistema es:

- Homogeneizar datos ambientales, nutricionales y de procesamiento.  
- Producir un puntaje simple, comparable y utilizable en el algoritmo de optimización.  
- Permitir combinar factores **económicos** (precio) y **ambientales** (sostenibilidad) dentro de la mochila 0/1.

El resultado final es un único valor entre **0–1**, donde:

- **1.0** → producto más sostenible  
- **0.0** → producto menos sostenible  

Este score se utiliza tanto para mostrar información al usuario como para soportar la lógica de optimización.

----------------------------
## Ejemplos para Probar los Endpoints del Backend

A continuación se incluyen ejemplos reales para probar el backend con `curl`, Postman o Thunder Client.  
Todos los endpoints están disponibles por defecto en:

```bash
http://localhost:3000
```
### 🔧 1. Endpoint: Optimización de Lista  
### `POST /optimization`

Este endpoint recibe un presupuesto y una lista de productos, y devuelve una selección optimizada según el modo elegido:

- `impact_and_savings` → mezcla ahorro + sostenibilidad  
- `impact_only` → solo sostenibilidad

## **Ejemplo 1 — Modo `impact_and_savings`**

**Request**

Body:

```json
{
  "budget": 9,
  "weights": {
    "mode": "impact_and_savings"
  },
  "items": [
    { "barcode": "A", "name": "Producto A", "price": 2, "quantity": 1, "sustainabilityScore": 0.30 },
    { "barcode": "B", "name": "Producto B", "price": 4, "quantity": 1, "sustainabilityScore": 0.80 },
    { "barcode": "C", "name": "Producto C", "price": 6, "quantity": 1, "sustainabilityScore": 0.90 },
    { "barcode": "D", "name": "Producto D", "price": 5, "quantity": 1, "sustainabilityScore": 0.70 },
    { "barcode": "E", "name": "Producto E", "price": 3, "quantity": 1, "sustainabilityScore": 0.60 },
    { "barcode": "F", "name": "Producto F", "price": 7, "quantity": 1, "sustainabilityScore": 0.95 },
    { "barcode": "G", "name": "Producto G", "price": 1, "quantity": 1, "sustainabilityScore": 0.20 }
  ]
}
```
Respuesta esperada:
```bash
{
    "budget": 9,
    "totalCost": 8,
    "totalCompositeScore": 1.8833333333333333,
    "baselineCost": 28,
    "savingsAbsolute": 20,
    "savingsPercentage": 0.7142857142857143,
    "baselineImpact": 4.45,
    "optimizedImpact": 1.6,
    "impactDelta": -2.85,
    "items": [
        {
            "barcode": "B",
            "name": "Producto B",
            "price": 4,
            "quantity": 1,
            "sustainabilityScore": 0.8,
            "selectedQuantity": 1
        },
        {
            "barcode": "E",
            "name": "Producto E",
            "price": 3,
            "quantity": 1,
            "sustainabilityScore": 0.6,
            "selectedQuantity": 1
        },
        {
            "barcode": "G",
            "name": "Producto G",
            "price": 1,
            "quantity": 1,
            "sustainabilityScore": 0.2,
            "selectedQuantity": 1
        }
    ]
}
```
Interpretación
El modelo combinó precios + sostenibilidad para encontrar la mejor lista dentro del presupuesto de 9.
Se seleccionan productos B, E y G.


## Ejemplo 2 — Modo impact_only
**Request**

Body:
```bash
{
  "budget": 9,
  "weights": {
    "mode": "impact_only"
  },
  "items": [
    { "barcode": "A", "name": "Producto A", "price": 2, "quantity": 1, "sustainabilityScore": 0.30 },
    { "barcode": "B", "name": "Producto B", "price": 4, "quantity": 1, "sustainabilityScore": 0.80 },
    { "barcode": "C", "name": "Producto C", "price": 6, "quantity": 1, "sustainabilityScore": 0.90 },
    { "barcode": "D", "name": "Producto D", "price": 5, "quantity": 1, "sustainabilityScore": 0.70 },
    { "barcode": "E", "name": "Producto E", "price": 3, "quantity": 1, "sustainabilityScore": 0.60 },
    { "barcode": "F", "name": "Producto F", "price": 7, "quantity": 1, "sustainabilityScore": 0.95 },
    { "barcode": "G", "name": "Producto G", "price": 1, "quantity": 1, "sustainabilityScore": 0.20 }
  ]
}
```
Respuesta esperada:
```bash
{
    "budget": 9,
    "totalCost": 9,
    "totalCompositeScore": 1.7,
    "items": [
        {
            "barcode": "A",
            "name": "Producto A",
            "price": 2,
            "quantity": 1,
            "sustainabilityScore": 0.3,
            "selectedQuantity": 1
        },
        {
            "barcode": "B",
            "name": "Producto B",
            "price": 4,
            "quantity": 1,
            "sustainabilityScore": 0.8,
            "selectedQuantity": 1
        },
        {
            "barcode": "E",
            "name": "Producto E",
            "price": 3,
            "quantity": 1,
            "sustainabilityScore": 0.6,
            "selectedQuantity": 1
        }
    ]
}
```
Interpretación
Aquí solo importa la sostenibilidad, no el precio.
El sistema elige los productos más sostenibles que caben justo en el presupuesto.

## 2. Endpoint: Obtener producto por código de barras
```bash
GET /products/:barcode
```

Request:
```bash
GET http://localhost:3000/products/5449000054227
```
Respuesta esperada
```bash
{
    "barcode": "5449000054227",
    "name": "Original Taste",
    "brand": "Coca-Cola",
    "imageUrl": "https://images.openfoodfacts.org/images/products/544/900/005/4227/front_en.406.400.jpg",
    "nutrition": {
        "nutriScore": "e",
        "novaGroup": 4
    },
    "sustainability": {
        "ecoScore": null,
        "ecoScoreScore": null,
        "packagingRecyclable": true
    },
    "prices": [
        {
            "price": 2.09,
            "currency": "EUR",
            "date": "2025-09-27"
        }
    ],
    "warnings": [
        "No se encontró información de ecoScore (sostenibilidad) para este producto."
    ]
}
```
Interpretación
Este endpoint combina datos de producto + precios + sostenibilidad.
Si falta información ambiental, se incluye una advertencia clara.

 --------------------------
# Uso de IA en este proyecto
Este backend utilizó IA para:
- Crear documentación técnica y comentarios de código
- Proponer estructuras de DTOs e interfaces
- Ayudar con la redacción del README
- Analizar información de APIs externas 
