# 🖨️ Impresora Virtual vía WhatsApp  
Procesa PDFs e Imágenes enviadas por WhatsApp y los envía a un servidor de impresión.

Este proyecto permite que ciertos números autorizados envíen **PDFs** o **imágenes** directamente por WhatsApp, y el sistema automáticamente los **descarga**, **convierte (si es imagen)** y los **envía a imprimir** a un servidor remoto.

---

## 🚀 Características

- 🔐 **Firewall de números autorizados**  
  Solo números específicos pueden usar el sistema.

- 🧩 **Soporte para PDFs por URL**  
  Si el mensaje contiene `https://...pdf`, el sistema lo descarga e imprime.

- 📎 **Soporte para PDFs adjuntos**  
  Cuando el usuario envía un PDF directo en WhatsApp, se imprime.

- 🖼️ **Convertir imágenes a PDF**  
  Cualquier imagen adjunta se convierte a PDF manteniendo su tamaño original.

- 🖨️ **Envío automático a servidor de impresión**  
  Compatible con cualquier backend que reciba una ruta de archivo.

- 🔄 **Sistema de reintentos para descargas**  
  Ideal para enlaces lentos o intermitentes.

- 🗑️ **Limpieza automática de temporales**

- 🔐 **Sistema de sesión persistente** con WhatsApp Web (`whatsapp-web.js`)

---

## 📁 Estructura del Proyecto

```
impresora/
├── index.js                 # Servidor Express principal
├── whatsapp.js              # Lógica de WhatsApp Web
├── index-JS.js              # Archivo adicional
├── package.json             # Dependencias
├── .env.example             # Variables de entorno (plantilla)
├── .gitignore               # Archivos a excluir de Git
├── LICENSE                  # Licencia ISC
├── README.md                # Este archivo
└── tmp/                     # Archivos temporales (no sincronizado)
```

---

## 🔧 Instalación

### Requisitos previos
- **Node.js** v16 o superior
- **npm** o **yarn**
- **SumatraPDF** instalado (si usas Windows)
- **Python 3.x** (para algunas dependencias)

### Pasos de instalación

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/tu-usuario/impresora-virtual.git
   cd impresora-virtual
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   ```bash
   cp .env.example .env
   ```
   Edita el archivo `.env` con tus configuraciones:
   ```env
   SUMATRA_PATH=C:\Facturacion\SumatraPDF\SumatraPDF.exe
   PRINTER_NAME=Mi Impresora
   PORT=9000
   AUTHORIZED_NUMBERS=51999999999,51988888888
   ```

4. **Inicia el servidor:**
   ```bash
   npm start
   ```
   O en modo desarrollo con auto-recarga:
   ```bash
   npm run dev
   ```

---

## 📚 Uso

### Endpoints disponibles

#### 1. **POST `/print-pdf`** - Imprimir desde JSON
Envía datos estructurados para generar y imprimir un ticket.

**Body:**
```json
{
  "header": "MI NEGOCIO",
  "subheader": "RUC: 12345678",
  "items": [
    { "name": "Producto 1", "qty": 2, "price": 50.00 },
    { "name": "Producto 2", "qty": 1, "price": 100.00 }
  ],
  "totals": {
    "subtotal": 200.00,
    "igv": 36.00,
    "total": 236.00
  },
  "footer": "Gracias por su compra"
}
```

#### 2. **POST `/upload-and-print`** - Imprimir PDF en base64
Envía un PDF codificado en base64.

**Body:**
```json
{
  "pdfBase64": "JVBERi0xLjQK..."
}
```

#### 3. **POST `/print-existing-pdf`** - Imprimir PDF existente
Imprime un PDF desde una ruta conocida.

**Body:**
```json
{
  "filePath": "C:/Users/Usuario/Downloads/documento.pdf"
}
```

#### 4. **POST `/print-text`** - Imprimir texto simple
Genera PDF automático desde texto.

**Body:**
```json
{
  "text": "Tu texto aquí..."
}
```

#### 5. **POST `/`** - Comando ESC/POS directo
Envía comandos ESC/POS directamente a la impresora USB.

#### 6. **GET `/tmp-list`** - Listar archivos temporales
Retorna la lista de PDFs generados (útil para debugging).

---

## ⚙️ Configuración

### Variables de entorno (.env)

| Variable | Descripción | Default |
|----------|-------------|---------|
| `SUMATRA_PATH` | Ruta a SumatraPDF.exe | `C:\Facturacion\SumatraPDF\SumatraPDF.exe` |
| `PRINTER_NAME` | Nombre de la impresora | (vacío = impresora predeterminada) |
| `TMP_DIR` | Directorio temporal | `./tmp` |
| `PORT` | Puerto del servidor | `9000` |
| `AUTHORIZED_NUMBERS` | Números de WhatsApp autorizados | (vacío) |
| `DOWNLOAD_TIMEOUT` | Timeout de descargas (ms) | `30000` |

---

## 🤝 Integración con WhatsApp

El archivo `whatsapp.js` maneja:
- ✅ Conexión automática con WhatsApp Web
- ✅ Validación de números autorizados
- ✅ Descarga de PDFs desde URLs
- ✅ Conversión de imágenes a PDF
- ✅ Limpieza automática de temporales
- ✅ Reintentos automáticos para descargas

---

## 🚨 Solución de problemas

### Error: "SumatraPDF no encontrado"
- Verifica que `SUMATRA_PATH` en `.env` sea correcto
- Asegúrate de que SumatraPDF esté instalado

### Error: "Impresora no encontrada"
- Deja `PRINTER_NAME` vacío para usar la impresora predeterminada
- O especifica el nombre exacto de tu impresora

### Error: "No se puede conectar a WhatsApp"
- Elimina la carpeta `session_impresora/` para reintentar la conexión
- Escanea el código QR cuando aparezca

### Los PDFs no se limpian
- Verifica permisos en la carpeta `tmp/`
- Aumenta el timeout en `setTimeout()` en `index.js`

---

## 📝 Licencia

Este proyecto está bajo la licencia ISC. Ver archivo `LICENSE` para más detalles.

---

## 👤 Autor

**ichpas** - [GitHub](https://github.com/ichpas)

---

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Ver `CONTRIBUTING.md` para detalles.

---

## 📞 Soporte

Para reportar bugs o solicitar features, abre un [issue](https://github.com/tu-usuario/impresora-virtual/issues).

---

**Última actualización:** Noviembre 2025
