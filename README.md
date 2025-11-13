# 🔍 OSINT & Pentesting Framework - Graph View

Framework interactivo de visualización en **grafos** para explorar herramientas de OSINT y Pentesting, con layouts radial y force-directed.

## ✨ Características Principales

### 🎯 Visualización en Grafo

- **Layout Radial**: Categorías en círculo, herramientas organizadas alrededor
- **Force-Directed Layout**: Simulación física con D3.js
- **Conexiones Inteligentes**: Herramientas similares conectadas automáticamente
- **Sin Duplicados**: Nodos únicos con múltiples relaciones

### 🎮 Interactividad

- **Drag & Drop**: Arrastra nodos para reorganizar
- **Zoom & Pan**: Navega por el grafo con facilidad
- **Hover Tooltips**: Información detallada al pasar el mouse
- **Click en Nodos**: Abre URLs de herramientas
- **Highlight Connections**: Resalta nodos y conexiones relacionadas

### 🔍 Búsqueda y Filtros

- **Búsqueda en Tiempo Real**: Filtra por nombre, categoría o descripción
- **Filtros por Tipo**: Gratis, Pago, Registro, Activa, Inactiva, Obsoleta
- **Estadísticas en Vivo**: Cuenta de categorías, herramientas y conexiones

### 🎨 Diseño

- **Modo Oscuro/Claro**: Switch intercambiable con persistencia
- **Responsive**: Adaptable a cualquier dispositivo
- **Animaciones Suaves**: Transiciones fluidas
- **Colores Inteligentes**: Nodos diferenciados por tipo

## 📋 Requisitos

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Servidor HTTP local para desarrollo

## 🚀 Instalación y Uso

### Opción 1: Servidor Node.js (Recomendado)

```bash
# Navegar a la carpeta del proyecto
cd Website

# Iniciar servidor HTTP
npx http-server -p 8080

# Abrir en el navegador
# http://localhost:8080
```

### Opción 2: Servidor Python

```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

### Opción 3: VS Code Live Server

1. Instalar extensión "Live Server"
2. Click derecho en `index.html`
3. Seleccionar "Open with Live Server"

## 📁 Estructura del Proyecto

```
Website/
│
├── index.html          # Página principal con estructura del grafo
├── styles.css          # Estilos para visualización de grafos
├── script.js           # Lógica + parser Excel + D3.js
├── README.md           # Documentación
│
└── data/
    └── PVVC - Pentesting.xlsx    # Archivo Excel con herramientas
```

## 📊 Formato del Excel

### Pestaña: "Platzi - Inteligencia"

El parser detecta automáticamente las columnas basándose en palabras clave:

| Campo | Palabras Clave Detectadas |
|-------|---------------------------|
| **Nombre** | nombre, name, herramienta, tool, título, title |
| **Categoría** | categoría, category, tipo, type, grupo, group |
| **URL** | url, link, enlace, sitio, website, web |
| **Descripción** | descripción, description, desc, detalle, details |
| **Estado** | estado, status, activo, active, vigencia |
| **Acceso** | acceso, access, precio, price, costo, cost, plan |
| **Notas** | notas, notes, observaciones, comentarios |
| **Tags** | tags, etiquetas, keywords, palabras clave |

### Ejemplo de Estructura

```
| Nombre | Categoría | URL | Descripción | Estado | Acceso |
|--------|-----------|-----|-------------|--------|--------|
| Shodan | Network   | ... | Motor...    | Activa | Gratis con registro |
```

## 🎨 Personalización

### Cambiar Colores

Edita las variables CSS en `styles.css`:

```css
:root {
    --accent-primary: #2563eb;    /* Color principal */
    --status-free: #10b981;       /* Badge gratis */
    --status-paid: #f59e0b;       /* Badge pago */
    /* ... más variables */
}
```

### Agregar Más Herramientas

1. Edita el archivo Excel: `data/PVVC - Pentesting.xlsx`
2. Asegúrate de estar en la pestaña "Platzi - Inteligencia"
3. Agrega filas con la información de las herramientas
4. Recarga la página

### Cambiar Pestaña del Excel

En `script.js`, línea 75:

```javascript
const sheetName = 'Platzi - Inteligencia';  // Cambiar aquí
```

## 🔧 Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS3**: Variables, Grid, Flexbox, Animaciones
- **JavaScript ES6+**: Fetch API, Async/Await, Arrow Functions
- **SheetJS (xlsx.js)**: Parsing de archivos Excel

## 🎯 Badges Automáticos

El sistema detecta automáticamente badges basándose en el contenido:

### Tipos de Acceso
- 🟢 **Gratis**: Detecta "gratis", "free", "libre"
- 🔵 **Registro**: Detecta "registro", "sign up", "account"
- 🟠 **Pago**: Detecta "pago", "paid", "premium", "subscription"

### Estados
- 🔵 **Activa**: Detecta "activa", "active", "vigente"
- ⚫ **Inactiva**: Detecta "inactiva", "inactive", "descontinuada"
- 🔴 **Obsoleta**: Detecta "obsoleta", "obsolete", "deprecated"

## 🔮 Próximas Funcionalidades (Fase 2)

- [ ] **Visualización en Grafo**: Usando D3.js o similar
- [ ] **Flujos de Trabajo**: Sistema de pasos sugeridos
- [ ] **Relaciones entre Herramientas**: Conexiones y dependencias
- [ ] **Exportar Resultados**: PDF, JSON, CSV
- [ ] **Modo de Comparación**: Comparar herramientas lado a lado
- [ ] **Favoritos**: Guardar herramientas favoritas localmente
- [ ] **Compartir**: Enlaces directos a categorías/herramientas

## 📝 Notas de Desarrollo

### Detección Inteligente de Columnas

El parser es flexible y puede adaptarse a diferentes estructuras de Excel:

```javascript
// El sistema busca columnas con nombres similares
const COLUMN_MAPPINGS = {
    name: ['nombre', 'name', 'herramienta', 'tool'],
    category: ['categoría', 'category', 'tipo', 'type'],
    // ...
};
```

### Modo Solo Lectura

El archivo Excel es cargado desde el servidor, **no desde el usuario**. Esto garantiza:
- ✅ Datos controlados y verificados
- ✅ Sin manipulación por parte del usuario
- ✅ Información consistente para todos

## 🤝 Contribuir

Para agregar herramientas o mejorar el framework:

1. Edita el archivo Excel con las nuevas herramientas
2. Mantén la estructura de columnas consistente
3. Usa las palabras clave reconocidas por el parser
4. Prueba localmente antes de desplegar

## 📄 Licencia

Este proyecto es de uso educativo y personal.

## 👨‍💻 Autor

Desarrollado con ❤️ usando Vanilla JavaScript

---

**¿Preguntas o Sugerencias?** Abre un issue o contribuye al proyecto.
