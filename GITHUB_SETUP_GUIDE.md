# Checklist: Preparar proyecto para GitHub

## ✅ QUÉ SUBIR (DO's)

### Archivos esenciales
- ✅ `index.js` - Código principal
- ✅ `whatsapp.js` - Lógica de WhatsApp
- ✅ `package.json` - Dependencias del proyecto
- ✅ `README.md` - Documentación completa
- ✅ `LICENSE` - Licencia del proyecto (ISC en este caso)

### Archivos de configuración
- ✅ `.env.example` - Plantilla de variables de entorno (SIN valores reales)
- ✅ `.gitignore` - Lista de archivos a ignorar

### Documentación
- ✅ `CONTRIBUTING.md` - Guía de contribuciones
- ✅ `CHANGELOG.md` (opcional) - Historial de cambios
- ✅ Comentarios en el código - Explicaciones de lógica compleja

---

## ❌ QUÉ NO SUBIR (Don'ts)

### Confidencial / Secretos
- ❌ `.env` - NUNCA subas el archivo real (contiene credenciales)
- ❌ Variables con valores reales:
  - Rutas reales (`SUMATRA_PATH`)
  - Números de teléfono real
  - Tokens o API keys
  - Contraseñas

### Dependencias
- ❌ `node_modules/` - Las dependencias se instalan con `npm install`
- ❌ `package-lock.json` (opcional pero recomendado incluir)

### Archivos de sesión
- ❌ `session_impresora/` - Contiene credenciales de WhatsApp Web
- ❌ `.wwebjs_cache/` - Caché de la sesión
- ❌ Cualquier carpeta con datos de sesión

### Archivos temporales
- ❌ `tmp/` - PDFs generados y archivos temporales
- ❌ `*.pdf` - Archivos PDF
- ❌ `*.log` - Archivos de log

### Archivos de sistema/IDE
- ❌ `.vscode/` - Configuración del editor (settings personales)
- ❌ `.idea/` - Configuración de IntelliJ/WebStorm
- ❌ `.DS_Store` - Metadata de macOS
- ❌ `Thumbs.db` - Metadata de Windows

### Otros
- ❌ `dist/` o `build/` - Compilados
- ❌ `.cache/` - Archivos de caché
- ❌ Archivos de backup (`*.bak`, `*.swp`)

---

## 🔍 Verificación antes de subir

Ejecuta estos comandos para verificar:

```bash
# Ver qué Git está listo para subir (no debería haber secretos)
git status

# Ver contenido del .gitignore
cat .gitignore

# Buscar archivos de .env (no debería haber .env, solo .env.example)
ls -la | grep env

# Buscar archivos sensibles (no debería encontrar nada)
git ls-files | grep -E "(node_modules|session_|\.env$|tmp/)"
```

---

## 📋 Proceso de GitHub

1. **Crear repositorio** en GitHub
2. **Inicializar Git** localmente:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/tu-usuario/impresora-virtual.git
   git push -u origin main
   ```

3. **Agregar un .gitignore correcto** ✅ (ya incluido)
4. **Incluir .env.example** ✅ (ya incluido)
5. **Documentación clara** ✅ (README mejorado)
6. **Licencia** ✅ (LICENSE incluido)

---

## 🔐 Seguridad: Antes y Después de Subir

### ANTES de primer push
```bash
# Verificar que NO hay archivos sensibles
git status  # No debe mostrar .env
git check-ignore -v .env  # Debe estar ignorado
git check-ignore -v session_impresora/  # Debe estar ignorado
```

### SI accidentalmente subiste .env
```bash
# 1. Eliminar del historio (IMPORTANTE)
git rm --cached .env
git commit -m "Remove .env file"
git push

# 2. Cambiar todas las credenciales (en el servidor/plataformas)
```

---

## 📦 Estructura final a subir

```
impresora/
├── index.js              ✅ SUBIR
├── whatsapp.js           ✅ SUBIR
├── index-JS.js           ✅ SUBIR
├── package.json          ✅ SUBIR
├── .env.example          ✅ SUBIR
├── .gitignore            ✅ SUBIR
├── LICENSE               ✅ SUBIR
├── README.md             ✅ SUBIR
├── CONTRIBUTING.md       ✅ SUBIR
│
├── node_modules/         ❌ NO SUBIR
├── .env                  ❌ NO SUBIR
├── session_impresora/    ❌ NO SUBIR
├── tmp/                  ❌ NO SUBIR
└── *.log                 ❌ NO SUBIR
```

---

## 🎯 Siguiente paso recomendado

```bash
# 1. Asegúrate de tener .gitignore correctamente
cat .gitignore

# 2. Instala dependencias (si aún no lo hiciste)
npm install

# 3. Crea .env desde .env.example
cp .env.example .env
# Edita .env con TUS valores personales

# 4. Verifica que Git ignorará lo correcto
git status  # No debería mostrar .env o session_impresora/

# 5. Inicial repositorio
git init
git add .
git commit -m "Initial commit"

# 6. Sube a GitHub
git remote add origin https://github.com/tu-usuario/impresora-virtual.git
git push -u origin main
```

---

**Estado:** ✅ Proyecto listo para GitHub
**Última revisión:** Noviembre 2025
