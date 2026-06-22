# Configuración de Microsoft Entra ID

Para integrar la autenticación con Microsoft Entra ID, sigue estos pasos:

## 1. Registra tu aplicación en Azure Portal

1. Ve a [Azure Portal](https://portal.azure.com)
2. Busca "App registrations"
3. Haz clic en "New registration"
4. Ingresa un nombre para tu aplicación (ej: "Hermes")
5. Selecciona "Accounts in this organizational directory only"
6. En "Redirect URI", selecciona "Single-page application (SPA)" y ingresa `http://localhost:4200`
7. Haz clic en "Register"

## 2. Obtén tus credenciales

Una vez registrada tu app:

1. Ve a la sección "Overview" y copia:
   - **Application (client) ID** → `YOUR_CLIENT_ID`
   - **Directory (tenant) ID** → `YOUR_TENANT_ID`

## 3. Actualiza la configuración

En `apps/web/src/app/modules/auth/auth.config.ts`, reemplaza:

```typescript
const TENANT_ID = 'YOUR_TENANT_ID';
const CLIENT_ID = 'YOUR_CLIENT_ID';
```

Con los valores que obtuviste en el paso anterior.

## 4. (Opcional) Ajusta la URI de redirección para producción

Cuando despliegues a producción, actualiza `REDIRECT_URI` en `auth.config.ts`:

```typescript
const REDIRECT_URI = 'https://tu-dominio.com';
```

Y en Azure Portal, agrega la nueva URI en:
- App registrations → Tu app → Authentication → Redirect URIs

## 5. Configura permisos (opcional)

Si necesitas acceder a otras APIs de Microsoft:

1. Ve a "API permissions"
2. Haz clic en "Add a permission"
3. Selecciona el API que necesitas (ej: Microsoft Graph)
4. Selecciona los permisos requeridos
5. Haz clic en "Grant admin consent" (si tienes permisos)

## 6. Genera un secreto de cliente (para backend, no necesario para SPA)

Para apps SPA, Angular + MSAL usa el flujo de autenticación implícito, así que no necesitas un secreto.

---

**Nota**: Los valores en `auth.config.ts` están en placeholders (`YOUR_CLIENT_ID`, `YOUR_TENANT_ID`). Asegúrate de reemplazarlos antes de hacer build para producción.
