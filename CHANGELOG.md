# Changelog

Registro interno de cambios realizados en el frontend de diagram2IaC.

---

## [0.1.0] - 2026-05-31

### Scaffolding inicial
- Proyecto creado con Vite + React + TypeScript usando pnpm
- Configurado Tailwind CSS v4 con tema dark personalizado (`@theme` directive)
- Alias `@/` configurado para imports desde `src/`
- Dependencias principales: `@xyflow/react`, `react-router-dom`, `zustand`, `lucide-react`

### Arquitectura y estructura
- Estructura de directorios modular: `components/`, `pages/`, `stores/`, `hooks/`, `api/`, `types/`
- Zustand stores para estado de proyectos y estado del canvas de diagramas
- React Router v7 con layout anidado (sidebar + outlet)
- Capa API separada (`api/diagram-api.ts`) para comunicación con backend Go

### Vistas implementadas
- **Dashboard** — Grid de proyectos con cards (nombre, provider, estado, fecha)
- **Wizard de creación** — Modal de 3 pasos: Nombre → Provider (AWS activo, Azure/GCP deshabilitados) → Credenciales (IAM Role ARN o Access Keys + región)
- **Detalle de proyecto** — Metadata, lista de diagramas, botón crear diagrama
- **Editor de diagramas** — Palette lateral con recursos AWS arrastrables, canvas ReactFlow, toolbar con Validate/Deploy
- **Settings** — Preferencias de editor y defaults (región, formato IaC)

### Lógica core: Validate → Deploy
- Botón Deploy deshabilitado por defecto
- Solo se habilita si la validación retorna éxito
- Cualquier cambio en nodos/edges resetea el estado de validación a `idle`
- Mock de validación exitosa cuando el backend no está disponible (para desarrollo)

### Documentación
- README.md con resumen del proyecto, tech stack, estructura y decisiones
- `docs/api-spec.md` — Contrato API completo para el backend Go (endpoints, modelos, reglas de validación, tabla de recursos AWS → Terraform)

---

## [0.1.1] - 2026-05-31

### Iconos AWS reales
- Reemplazados iconos genéricos de Lucide por SVGs custom que representan visualmente cada servicio AWS (23 iconos)
- VPC (grid), S3 (bucket/cilindro), Lambda (símbolo λ), RDS (cylinder), EC2 (server box), Security Group (shield), etc.

### Mejora de navegación
- Botón "Back" en el toolbar del editor de diagramas para volver al detalle del proyecto
- Botón "Save" placeholder en el toolbar

### Settings rediseñado
- Eliminada configuración de URL del backend (se conecta por defecto al Go backend)
- Añadidas preferencias de editor: auto-save, minimap, snap-to-grid (toggles)
- Selector de formato IaC por defecto (Terraform, CloudFormation, Pulumi)
- Sección "About" con versión y estado del backend

### CHANGELOG
- Creado este archivo para tracking interno de cambios

---

## [0.1.2] - 2026-05-31

### Dark/Light mode
- Implementado sistema de temas con Zustand + CSS custom properties
- Variables de color movidas a `:root` (dark por defecto) y `[data-theme="light"]`
- Toggle en el sidebar (Sun/Moon icon) con persistencia en localStorage
- `ThemeProvider` wrapper que sincroniza el atributo `data-theme` en `<html>`
- Transición suave de 200ms en cambio de tema

### Renombrar diagramas
- Nombre del diagrama ahora es clickeable en el toolbar del editor
- Al hacer click aparece un input inline para editar
- Se confirma con Enter o blur, se cancela con Escape
- Icono de lápiz aparece on hover para indicar que es editable

### Timestamps delegados al backend
- `createdAt` y `updatedAt` ahora son opcionales en los tipos (`Project`, `Diagram`)
- Frontend ya no genera timestamps al crear proyectos — el backend será responsable
- UI muestra "Pending" o "—" cuando no hay timestamp disponible
- Datos mock del store mantienen timestamps para la demo

---

## [0.1.3] - 2026-05-31

### Animaciones y polish (principios Emil Kowalski + minimalist-ui)
- Instalado `motion` (Framer Motion successor) para animaciones declarativas
- Custom easing curves en CSS: `--ease-out`, `--ease-in-out`, `--ease-drawer` (cubic-bezier)
- Feedback táctil global: todos los botones hacen `scale(0.97)` en `:active` (160ms ease-out)
- Project cards con stagger animation en entrada (opacity + translateY, 60ms delay entre cards)
- Cards hover mejorado: shadow difusa + arrow translate en hover
- Modal de creación con animación de entrada (scale 0.95 + fade, backdrop blur animado)
- Main content area con fade-in al montar
- `prefers-reduced-motion`: todas las animaciones se desactivan para accesibilidad
- Font cambiado de Inter a Geist (recomendación de las skills)

### Skills disponibles documentadas
- `emil-design-eng` — Filosofía de animaciones y micro-interactions
- `design-taste-frontend` — Anti-slop (no aplica a dashboards, solo landing pages)
- `minimalist-ui` — Scroll reveals, stagger, subtle shadows
- `high-end-visual-design` — Nivel agencia (double-bezel, motion choreography)
- `stitch-design-taste` — Para Google Stitch (no aplicable aquí)

---

## [0.1.4] - 2026-05-31

### Iconos oficiales de AWS
- Instalado paquete `aws-react-icons` (iconos oficiales del AWS Architecture Kit)
- Reemplazados todos los SVGs custom por componentes del paquete oficial
- S3 ahora muestra el icono real del bucket (verde con forma de cubo), no un cilindro
- Cada servicio tiene su icono real: EC2 (naranja compute), Lambda (naranja function), RDS (azul database), VPC, etc.
- Los iconos tienen los colores oficiales de cada categoría AWS (verde storage, naranja compute, azul database, rosa integration)

---

## [0.1.5] - 2026-05-31

### Dashboard real separado de Projects
- **Dashboard** (`/`) — Vista de overview con:
  - 4 stat cards con métricas (Projects, Diagrams, Providers, Deployed)
  - Lista de proyectos recientes (últimos 3)
  - Panel de Quick Actions
  - Todas las cards con stagger animation
- **Projects** (`/projects`) — Vista de grid con todos los proyectos + botón "New Project"
- Rutas ahora separadas correctamente en el router

### Animaciones completas (aplicando emil-design-eng)
- Todos los botones primarios con hover shadow animado (`shadow-accent/20` → `shadow-accent/30`)
- "New Project" y "New Diagram" con animación de entrada (`scale(0.95)` → `1`)
- Project detail: back button con slide-in desde la izquierda
- Info cards con stagger (60ms entre cada una)
- Diagrams list con stagger individual
- Hover en cards/rows: border-color + shadow con easing custom
- Transiciones usando `cubic-bezier(0.23, 1, 0.32, 1)` (ease-out de Emil Kowalski)
- Quick Actions con hover states suaves

### Pendiente para próximas iteraciones
1. **Persistencia real** — Conectar Zustand al backend Go (CRUD real)
2. **Export diagram** — Exportar como imagen o JSON
3. **Auto-layout** — Botón para organizar nodos automáticamente (dagre/elkjs)
4. **Connection validation visual** — Mostrar en rojo si una conexión entre nodos no es válida

---

## [0.2.0] - 2026-05-31

### Cursor fix
- `cursor: pointer` global en todos los `<button>` elements
- `cursor: not-allowed` en botones `:disabled`

### Toast notifications
- Sistema completo de toasts: store Zustand + componente animado con AnimatePresence
- Posición: esquina inferior derecha, z-50
- Tipos: success (verde), error (rojo), info (accent)
- Auto-dismiss después de 4 segundos
- Dismiss manual con botón X
- Animación de entrada/salida: slide-up + fade (150ms, ease-out custom)
- Integrado en toolbar: validate success/error + deploy triggered

### Undo/Redo
- Hook `useUndoRedo` con historial de hasta 50 estados
- Guarda snapshot de nodos+edges antes de cada cambio
- Shortcuts: Cmd+Z (undo), Cmd+Shift+Z / Cmd+Y (redo)

### Keyboard shortcuts
- Hook `useKeyboardShortcuts` genérico (soporta mod+key, mod+shift+key)
- Delete/Backspace para eliminar nodos/edges seleccionados
- El canvas desactiva `deleteKeyCode` nativo de ReactFlow para usar el nuestro con undo

### Node properties panel
- Panel lateral derecho que aparece al clickear un nodo (animación slide-in)
- Muestra campos configurables según el tipo de recurso:
  - EC2: Instance Name, Type, AMI
  - S3: Bucket Name, Versioning
  - RDS: Identifier, Engine, Instance Class
  - Lambda: Function Name, Runtime, Memory
  - VPC: Name, CIDR Block
  - Subnet: Name, CIDR, AZ
  - DynamoDB: Table Name, Partition Key, Billing
  - SQS: Queue Name, Visibility Timeout
  - ALB: Name, Scheme
- Se cierra con X o al clickear el canvas vacío

### Code splitting
- DiagramPage cargada con `lazy()` + Suspense
- Bundle principal: 394KB (era 629KB) — reducción del 37%
- Editor de diagramas: 235KB cargado bajo demanda
- Loading spinner mientras se carga el editor
