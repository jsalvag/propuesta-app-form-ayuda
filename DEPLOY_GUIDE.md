# FormAyuda - Guide de despliegue final (30 segundos)

## Estado actual
- **Frontend:** https://4c7c698b.formayuda.pages.dev
- **Base de datos D1:** `formayuda-db` creada y lista
- **Backend:** Código compilado y listo para desplegar (Worker de Cloudflare)
- **Bloqueo actual:** Necesitamos registrar tu subdominio `workers.dev` y crear un API Token para el despliegue del backend.

## ¿Por qué hay que hacer esto manualmente?
Cloudflare requiere verificación de identidad (Google login + 2FA en tu caso) para activar el servicio de Workers y crear tokens de API. No existe forma no-interactiva de saltear este paso con un token OAuth de CLI.

---

## Paso 1: Registrar subdominio workers.dev (1 click)

Abre este enlace en tu navegador (ya estás logueado con Google en Cloudflare):
**https://dash.cloudflare.com/d082a0e773c401fb2db6498d4412e719/workers-and-pages**

Haz clic en **Get started** o **Overview**. Eso automáticamente registrará tu subdominio `workers.dev`.

---

## Paso 2: Crear API Token (30 segundos)

Ve a: https://dash.cloudflare.com/profile/api-tokens

Haz clic en **Create Token** → Usa la plantilla **Edit Cloudflare Workers** o crea uno Custom con estos permisos:

| Permiso | Tipo | Acción |
|---------|------|---------|
| Account:Account Settings | View |   |
| Cloudflare Pages | Edit |   |
| Workers Scripts | Edit |   |
| D1 Databases | Edit |   |
| Account:Workers Scripts | Edit |   |

Luego haz clic en **Continue to summary** → **Create Token**.

Copia el valor del token (solo se muestra una vez).

---

## Paso 3: Pegar sólo 3 comandos en tu terminal

Entra al proyecto backend:
```powershell
pushd "C:\Users\jsalvag\20260624-terremoto\propuesta-app-form-ayuda\backend"

# Desplegar el Worker
npx wrangler deploy

# Crear la base de datos (si aún no se creo)
npx wrangler d1 execute formayuda-db --local --command="SELECT 1"
```

**Listo. El backend estará en:**
`https://formayuda-api.YOUR_SUBDOMAIN.workers.dev`

Luego actualice `frontend/.env.production` con esa URL y re-deploya el frontend con:
```powershell
pushd "C:\Users\jsalvag\20260624-terremoto\propuesta-app-form-ayuda\frontend"
npx wrangler pages deploy dist --project-name=formayuda --branch=main
```

## ✅ Checklist de wrap-up
- [ ] Frontend desplegado en Pages: **https://4c7c698b.formayuda.pages.dev**
- [ ] Base de datos D1 creada: **formayuda-db**
- [ ] Backend compila correctamente y listo para wrangler deploy
- [ ] Subdominio workers.dev registrado
- [ ] API Token creado en el panel
- [ ] Worker desplegado con `npx wrangler deploy`
- [ ] Frontend rebuildado y re-deployado con URL correcta del API
