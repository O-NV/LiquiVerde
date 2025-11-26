# Plataforma de Retail Inteligente — Frontend

Frontend desarrollado en **Angular**, parte del proyecto de optimización de compras con criterios de **ahorro** y **sostenibilidad**.  
Permite:

- Buscar productos por código de barras  
- Visualizar ficha de producto (nutrición + sostenibilidad + precios)  
- Crear listas de compra  
- Enviar listas al backend para optimización multicriterio  
- Mostrar resultados, ahorros y mejoras de impacto ambiental  

---

## Tecnologías

- **Angular 19.2.19**
- **TypeScript**
- **Angular Material**
- **Open Food Facts API**
- **Open Food Prices API**

---

# Requisitos

Antes de iniciar debes tener instalado:

- **Node.js v20.18.3**
- **Angular CLI global:**

```bash
npm install -g @angular/cli
```

# Instalación
```bash
git clone <URL_DEL_REPO>
cd frontend
npm install
```

# Variables de Entorno
```bash
/public/env.js
```
# Ejecución en Local 
```bash
ng serve
```

  El frontend quedará disponible en: http://localhost:4200

--------------------
## Guía Básica de Uso de la Aplicación

Esta aplicación permite buscar productos, revisar su sostenibilidad y generar una lista de compras optimizada según presupuesto y criterios ambientales/económicos.

A continuación se explica el flujo básico de uso para cualquier usuario.

---

### 1. Buscar un producto

1. Ingresa el código de barras en el buscador.
2. Presiona el botón **Buscar**.
3. La aplicación consultará las APIs de:
   - Open Food Facts (información del producto)
   - Open Food Prices (precios)
4. Se mostrará una tarjeta con:
   - Nombre del producto  
   - Marca  
   - NutriScore / NOVA  
   - EcoScore  
   - Puntaje total de sostenibilidad  
   - Último precio encontrado  

---

### 2. Agregar productos a la lista

En la ficha del producto encontrarás un botón **Agregar a la Lista**.

Al agregarlo:
- Puedes definir la **cantidad** de unidades.
- Puedes seguir buscando más productos y repetir el proceso.
- La lista muestra un resumen con todos los productos agregados.

---

### 3. Definir presupuesto
En la sección de optimización:
1. Ingresa el **presupuesto total** disponible.
2. Selecciona el **modo de optimización**:
   - prioriza sostenibilidad
   - balancea sostenibilidad + ahorro

---

### 4. Ejecutar optimización

Al hacer clic en **Optimizar Lista**, la app enviará los productos al backend, donde:

- Se transforma el problema en un knapsack 0/1
- Se decide cuáles unidades incluir
- Se compara el resultado con la lista original

La optimización devuelve:

- **Unidades seleccionadas**
- **Costo optimizado**
- **Ahorro total**
- **Ahorro porcentual**
- **Impacto ambiental inicial**
- **Impacto ambiental optimizado**


------------
En este proyecto se utilizó IA para:
- Explorar diseños de UI y flujo de usuario
- Generar documentación inicial
- Redacción de secciones del README
- Correcciones de estilo y estructura de código

