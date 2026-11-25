# Agua Wander Mobile — Ionic + Angular + Capacitor

Primera base de desarrollo para la app móvil de Agua Wander. El proyecto usa Angular standalone, Ionic UI, Capacitor para iOS/Android y Supabase (PostgreSQL + Auth) para datos en la nube.

## Lo que incluye esta primera entrega
- Panel inicial responsive con identidad visual Agua Wander.
- Pantalla de acceso con Supabase Auth (requiere configurar el proyecto).
- Módulo inicial de clientes: listado, búsqueda y alta.
- Módulo inicial de inventario: listado y alta.
- Esquema SQL inicial: perfiles, clientes, productos, pedidos, partidas y movimientos de inventario.
- Configuración inicial de Capacitor para `com.aguawander.mobile`.

> Importante: esta es la base funcional inicial, no el ERP terminado. Ventas, producción, compras, rutas, reportes, permisos por rol y sincronización offline todavía deben implementarse y probarse.

## Requisitos
- Node.js LTS y npm.
- Ionic CLI: `npm install -g @ionic/cli`
- Android Studio para Android.
- macOS + Xcode para compilar iOS (Apple requiere macOS para la compilación nativa local).
- Una cuenta/proyecto Supabase.

## 1. Instalar dependencias y ejecutar
```bash
npm install
ionic serve
```

## 2. Conectar Supabase
1. Crea un proyecto en https://supabase.com.
2. Abre SQL Editor y ejecuta `supabase/schema.sql`.
3. En Project Settings → API, copia Project URL y la publishable key (o anon key legacy).
4. Sustituye `YOUR_PROJECT` y `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY` en `src/environments/environment.ts`.
5. En Authentication, crea los usuarios del equipo desde el panel de administración. No habilites el registro público para empleados.

La clave `service_role` o cualquier secreto de servidor NUNCA debe colocarse en esta aplicación móvil.

## 3. Agregar plataformas nativas
```bash
npm run build
npx cap add android
npx cap add ios
npx cap sync
npx cap open android
npx cap open ios
```

Android puede compilarse desde Windows con Android Studio. Para compilar y firmar la app de iPhone se necesita macOS con Xcode.

## 4. Próximas fases
1. Autorización por roles real (administrador, ventas, inventario, producción y distribución).
2. CRUD completo de clientes y productos (editar, desactivar, historial).
3. Ventas y pedidos con transacciones atómicas y descuento de inventario.
4. Producción, control de calidad, envases retornables y rutas de entrega.
5. Reportes, indicadores y exportación.
6. Pruebas de seguridad RLS, respaldo, auditoría y publicación en tiendas.

## Decisiones pendientes antes de activar producción
- Confirmar precios, catálogo y unidades reales.
- Confirmar si se permitirá vender a crédito y registrar pagos/abonos.
- Definir quién podrá ver costos, ganancias y reportes financieros.
- Validar roles y empleados autorizados.

## Referencia visual
La carpeta `docs/` contiene la imagen de panel compartida como referencia del diseño solicitado. La primera pantalla ya adapta la paleta azul y el estilo de tarjetas al formato móvil.

## Seguridad antes de producción
Las políticas SQL iniciales permiten operaciones a cualquier usuario autenticado; antes de usar datos reales hay que aplicar permisos específicos por rol y revisar las políticas RLS.
