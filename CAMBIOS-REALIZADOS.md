# Registro de Cambios — JEANLOGISTICS / Seguridad Patrimonial

> Fecha de último registro: **14 de Marzo 2026**

---

## Backend — `Seguridad_Patrimonial_CocaCola_Back` (Laravel / PHP)

### Tablas de Base de Datos (Migraciones)

| Tabla | Acción | Descripción |
|---|---|---|
| `risk_levels` | **CREADA** | Niveles de riesgo: Crítico, Alto, Medio, Bajo, Insignificante |ya
| `area_categories` | **CREADA** | Categorías de áreas con responsable y especialista por planta |ya
| `vulnerability_points` | **MODIFICADA** | +`risk_level`, +`probability`, +`consequence`, +`exposure`, +`danger_degree`, +`consequences_description`, `operative_unit` ahora nullable |ya
| `farm_areas` | **MODIFICADA** | +`area_category_id` (FK → `area_categories`) |ya
| `corrective_actions` | **MODIFICADA** | +`email_opened_at` |ya
| `catalogs` | **MODIFICADA** | Nuevo tipo `vulnerability_point_area_type` | ya

---

### Migraciones por archivo

```
2025_03_07_000000_add_email_opened_at_to_corrective_actions_table.php
2026_03_03_160000_add_risk_level_to_vulnerability_points_table.php
2026_03_03_170000_create_risk_levels_table.php
2026_03_13_180000_add_risk_analysis_fields_to_vulnerability_points_table.php
2026_03_13_181000_seed_controlable_risk_levels.php
2026_03_13_182000_replace_old_risk_levels_with_new_ones.php
2026_03_13_183000_add_vulnerability_point_area_type_to_catalogs.php
2026_03_13_184000_create_area_categories_table.php
2026_03_13_184500_add_area_category_id_to_farm_areas_table.php
2026_03_13_190000_make_operative_unit_nullable_on_vulnerability_points.php
```

---ya

### Modelos PHP

| Archivo | Acción |
|---|---|
| `app/Models/VulnerabilityEvaluations/VulnerabilityPoint.php` | Modificado — campos de análisis de riesgo |ya
| `app/Models/VulnerabilityEvaluations/CorrectiveAction.php` | Modificado — campo `email_opened_at` |ya
| `app/Models/Farms/FarmArea.php` | Modificado — relación con `AreaCategory` |ya
| `app/Models/Farms/AreaCategory.php` | **NUEVO** |ya
| `app/Models/VulnerabilityEvaluations/RiskLevel.php` | **NUEVO** |ya

---

### Controladores PHP

| Archivo | Acción |
|---|---|
| `app/Http/Controllers/VulnerabilityEvaluations/VulnerabilityPointController.php` | Modificado |ya
| `app/Http/Controllers/VulnerabilityEvaluations/CorrectiveActionController.php` | Modificado |ya
| `app/Http/Controllers/Farms/FarmAreaController.php` | Modificado |ya
| `app/Http/Controllers/Farms/AreaCategoryController.php` | **NUEVO** |ya
| `app/Http/Controllers/Incidences/IncidenceController.php` | Modificado |ya
| `app/Http/Controllers/SafetyTours/SafetyTourController.php` | Modificado |ya
| `app/Http/Controllers/Reports/VulnerabilityPointReportController.php` | Modificado |ya

---

### Otros archivos backend

| Archivo | Acción |
|---|---|
| `routes/api.php` | Modificado — nuevas rutas |ya
| `app/Criteria/Farms/FarmAreaCriteria.php` | Modificado |ya
| `app/Criteria/Farms/FarmCriteria.php` | Modificado |ya
| `app/Http/Requests/Farms/FarmAreaUpdateRequest.php` | Modificado |ya
| `app/Http/Requests/VulnerabilityEvaluations/VulnerabilityPointCreateRequest.php` | Modificado |ya
| `app/Http/Requests/IncidenceCreateRequest.php` | Modificado |ya
| `app/Helpers/CommonFunctions.php` | Modificado |ya
| `app/Exports/ViewExport.php` | Modificado |ya
| `resources/views/reports/pdf/vulnerability_point.blade.php` | Modificado |ya
| `resources/views/reports/excel/vulnerability_points_concentrado.blade.php` | **NUEVO** |ya
| `.env.example` | Modificado | ya

---

### Seeders nuevos ya

```
database/seeders/Farms/TijuanaAreaCategoriesSeeder.php
database/seeders/Farms/TijuanaAreasByCategorySeeder.php
database/seeders/Farms/TijuanaTransportAreasSeeder.php
database/seeders/Farms/CuauhtemocAreaCategoriesSeeder.php
database/seeders/Farms/CuauhtemocAreasByCategorySeeder.php
database/seeders/Farms/LosMochisAreaCategoriesSeeder.php
database/seeders/Farms/LosMochisAreasByCategorySeeder.php
```

---

## Frontend — `patrimonial_JEANLOGISTICS` (Angular)

### Módulos modificados

#### `ergonomic`
- `list-ergonomic.component.html / ts / scss` — Modificado
- `store-ergonomic.component.html / ts / scss` — Modificado
- `list-tours.component.html / ts` — **NUEVO**
- `modal-detail-tours.component.html / ts / scss` — **NUEVO**
- `modal-qr-guards.component.html / ts / scss` — **NUEVO**
- `ergonomic.service.ts` — Modificado
- `tours.service.ts` — **NUEVO**
- `ergonomic.module.ts`, `ergonomic.routing.ts` — Modificado

#### `expedients` *(Módulo nuevo completo)*
- `expedients.module.ts` — **NUEVO**
- `expedients.routing.ts` — **NUEVO**
- `list-expedients.component.html / ts / scss` — **NUEVO**
- `store-expedients.component.html / ts / scss` — **NUEVO**
- `list-tours.component.html / ts` — **NUEVO**
- `modal-detail-tours.component.html / ts` — **NUEVO**
- `modal-qr-guards.component.html / ts / scss` — **NUEVO**
- `expedients.service.ts` — **NUEVO**

#### `incident`
- `list-incident.component.html / ts / scss` — Modificado
- `store-incident.component.html / ts` — Modificado
- `modal-detail-incident.component.html / ts / scss` — Modificado
- `incident.service.ts` — Modificado
- `incident.module.ts`, `incident.routing.ts` — Modificado

#### `investigation`
- `list-investigation.component.html / ts` — Modificado
- `store-investigation.component.html / ts` — Modificado
- `investigation.service.ts` — Modificado
- `investigation.module.ts`, `investigation.routing.ts` — Modificado

#### `dashboard`
- `main.component.html / ts / scss` — Modificado
- `dashboard.service.ts` — Modificado
- `dashboard.module.ts` — Modificado

#### `category`
- `list-category.component.html / ts / scss` — Modificado
- `store-category.component.html / ts` — Modificado
- `list-turns.component.html / ts` — **NUEVO**
- `store-turn.component.html / ts / scss` — **NUEVO**
- `modal-qr-guards.component.html / ts / scss` — **NUEVO**
- `category.service.ts` — Modificado
- `category.module.ts`, `category.routing.ts` — Modificado

#### `movements`
- `movement-detail-modal.component.html / ts / scss` — **NUEVO**

#### `auth`
- `action-detail.component.html / ts / scss` — **NUEVO**
- `public-dropzone.component.html / ts / scss` — **NUEVO**
- `action.service.ts` — **NUEVO**
- `sign-in.component.html` — Modificado
- `auth.module.ts` — **NUEVO**

#### Otros módulos modificados
- `brands` — list, store, service, routing
- `binnacle` — list, service
- `accident` — list, service, modal-detail
- `incapacity` — list, service
- `general-consultation` — list, store, modal-detail, module

---

### Archivos de Core / Layout

| Archivo | Acción |
|---|---|
| `src/app/core/auth/auth.service.ts` | Modificado |
| `src/app/core/interceptor/offices.interceptor.ts` | Modificado |
| `src/app/core/navigation/navigation-routes.config.ts` | Modificado |
| `src/app/core/user/user.types.ts` | Modificado |
| `src/app/app.module.ts` | Modificado |
| `src/app/app.routing.ts` | Modificado |
| `src/app/app-routing.module.ts` | **NUEVO** |
| `src/app/layouts/full/full.component.html` | Modificado |
| `src/app/layouts/full/shared/breadcrumb/breadcrumb.component.html / ts / scss` | Modificado |
| `src/app/layouts/full/horizontal/header/header.component.ts` | Modificado |
| `src/app/layouts/full/horizontal/office-select/office-select.component.html / ts` | Modificado |
| `src/app/layouts/full/horizontal/office-select/office-select.service.ts` | Modificado |
| `src/app/layouts/full/vertical/sidebar/branding.component.ts` | Modificado |
| `angular.json`, `package.json`, `package-lock.json` | Modificado |

---

## Frontend — `banking_JEANLOGISTICS` (Ionic / Angular)

### Módulo `vulnerability-points`

| Archivo | Descripción |
|---|---|
| `vulnerability-points.page.html / ts / scss` | Vista principal de puntos de vulnerabilidad |
| `add-vulnerability-point.component.html / ts / scss` | Formulario para agregar punto |
| `corrective-actions.page.html / ts / scss` | Lista de acciones correctivas |
| `vulnerability-point-form/` | Formulario detallado |
| `vulnerability-points-routing.module.ts` | Routing del módulo |
| `vulnerability-points.module.ts` | Módulo principal |

### Otros archivos

| Archivo | Descripción |
|---|---|
| `src/app/auth.interceptor.ts` | Interceptor de autenticación HTTP |

---

## Resumen ejecutivo

El trabajo principal giró en torno a tres ejes:

1. **Sistema de Análisis de Riesgo** — Nuevas tablas `risk_levels` y `area_categories`, campos de análisis (`probability`, `consequence`, `exposure`, `danger_degree`) en `vulnerability_points`, y toda la integración frontend/backend correspondiente.

2. **Módulo de Expedientes** — Creado desde cero en el frontend `patrimonial_JEANLOGISTICS` con su propio módulo, routing, páginas, modales y servicio.

3. **Categorías de Áreas por Planta** — Seeders para Tijuana, Cuauhtémoc y Los Mochis con sus respectivas categorías y áreas.
