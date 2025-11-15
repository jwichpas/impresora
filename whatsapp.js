// ======================================================
// 📌 IMPORTS
// ======================================================
const pkg = require("whatsapp-web.js");
const { Client, LocalAuth, MessageMedia } = pkg;
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const mime = require("mime-types");
const qrcode = require("qrcode-terminal");
const chalk = require("chalk");
const PDFDocument = require("pdfkit");   // <-- IMPORTANTE (corregido)

// ======================================================
// 📁 CONFIGURACIÓN
// ======================================================
const PDF_DIR = "C:/Web/tmp_pdfs";
const PRINT_SERVER = "http://192.168.18.20:9000/print-existing-pdf";
const MAX_RETRIES = 3;

// 🔥 FIREWALL DE NÚMEROS AUTORIZADOS
const ALLOWED_NUMBERS = [
    "51947335876@c.us",
    "51990353803@c.us"
];

// Crear carpeta si no existe
if (!fs.existsSync(PDF_DIR)) {
    fs.mkdirSync(PDF_DIR, { recursive: true });
}

// ======================================================
// 🔧 LOGS PROFESIONALES
// ======================================================
const log = {
    info: (msg) => console.log(chalk.cyan("[INFO]"), msg),
    success: (msg) => console.log(chalk.green("[OK]"), msg),
    warn: (msg) => console.log(chalk.yellow("[WARN]"), msg),
    error: (msg) => console.log(chalk.red("[ERROR]"), msg),
};

// ======================================================
// 🔍 VALIDAR SESIÓN WHATSAPP
// ======================================================
const SESSION_DIR = path.join(process.cwd(), "session_impresora");

function validateSession() {
    if (!fs.existsSync(SESSION_DIR)) {
        log.warn("No existe una sesión guardada. Se generará un nuevo QR.");
        return false;
    }

    const files = fs.readdirSync(SESSION_DIR);
    if (!files.length) {
        log.warn("La sesión está vacía. Se generará un nuevo QR.");
        return false;
    }

    log.success("Sesión encontrada.");
    return true;
}

validateSession();
// ======================================================
// 🤖 CLIENTE WHATSAPP
// ======================================================
const client = new Client({
    authStrategy: new LocalAuth({
        clientId: "impresora",       // solo el nombre del cliente
        dataPath: path.join(process.cwd(), "session_impresora") // carpeta donde se guarda todo
    }),
    puppeteer: {
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
    },
});

client.on("qr", (qr) => {
    log.info("Escanea este QR para iniciar sesión:");
    qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
    log.success("WhatsApp Web conectado y listo.");
});

// ======================================================
// 📥 FUNCIÓN DESCARGAR PDF (con reintentos)
// ======================================================
async function downloadPDF(url) {
    const fileName = `pdf_${Date.now()}.pdf`;
    const localPath = path.join(PDF_DIR, fileName);

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            log.info(`Descargando PDF (${attempt}/${MAX_RETRIES}): ${url}`);

            const response = await axios.get(url, { responseType: "arraybuffer" });
            fs.writeFileSync(localPath, response.data);

            log.success(`PDF guardado en: ${localPath}`);
            return localPath;

        } catch (err) {
            log.warn(`Intento ${attempt} fallido: ${err.message}`);
            if (attempt === MAX_RETRIES) throw new Error("No se pudo descargar el PDF.");
        }
    }
}

// ======================================================
// 🖨️ FUNCIÓN ENVIAR PDF A IMPRESORA
// ======================================================
async function sendToPrinter(filePath) {
    try {
        await axios.post(PRINT_SERVER, { filePath });
        log.success(`PDF enviado a impresión: ${filePath}`);
    } catch (err) {
        log.error(`Error enviando a impresora: ${err.message}`);
        throw err;
    }
}

// ======================================================
// 🖼️ FUNCION: Imagen → PDF (manteniendo ancho original)
// ======================================================
async function imageToPDF(imageBuffer, mimetype) {
    return new Promise((resolve, reject) => {
        const pdfPath = path.join(PDF_DIR, `img_${Date.now()}.pdf`);
        const doc = new PDFDocument({ autoFirstPage: false });

        const stream = fs.createWriteStream(pdfPath);

        doc.pipe(stream);

        doc.info.Title = "Imagen convertida a PDF";

        // Obtener dimensiones reales de la imagen
        try {
            const img = doc.openImage(imageBuffer);

            doc.addPage({
                size: [img.width, img.height] // mantiene ancho y alto sin escalar
            });

            doc.image(img, 0, 0);

            doc.end();

            stream.on("finish", () => resolve(pdfPath));
        } catch (e) {
            reject(e);
        }
    });
}
// ======================================================
// 🧹 BORRAR ARCHIVO TEMPORAL
// ======================================================
function deleteTemp(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            log.info(`Archivo temporal eliminado: ${filePath}`);
        }
    } catch (err) {
        log.warn(`No se pudo eliminar el archivo: ${err.message}`);
    }
}

// ======================================================
// 📩 PROCESAR MENSAJES DE WHATSAPP
// ======================================================
client.on("message", async (msg) => {
    try {
        const sender = msg.from;

        // 🔥 FIREWALL DE NÚMEROS
        if (!ALLOWED_NUMBERS.includes(sender)) {
            log.warn(`Mensaje bloqueado de: ${sender}`);
            // return msg.reply("❌ No estás autorizado para usar este servicio.");
        }

        const body = msg.body || "";

        // RegEx para detectar PDF en links
        const pdfRegex = /(https?:\/\/[^\s]+\.pdf)/gi;
        const matches = [...body.matchAll(pdfRegex)];

        // ------------------------------------
        // 1️⃣ PDF vía URL
        // ------------------------------------
        if (matches.length > 0) {
            for (const match of matches) {
                const pdfURL = match[0];
                log.info(`PDF detectado: ${pdfURL}`);

                msg.reply("📥 Recibí un PDF. Descargando...");

                const localPath = await downloadPDF(pdfURL);
                await sendToPrinter(localPath);

                msg.reply("🖨️ PDF enviado a impresión.");

                deleteTemp(localPath);
            }
        }

        // ---------------------------
        // 2️⃣ PDF o IMAGEN adjunta
        // ---------------------------
        if (msg.hasMedia) {
            const media = await msg.downloadMedia();

            // PDF nativo
            if (media.mimetype === "application/pdf") {
                const filePath = path.join(PDF_DIR, `wa_${Date.now()}.pdf`);
                fs.writeFileSync(filePath, Buffer.from(media.data, "base64"));

                log.info(`PDF adjunto guardado: ${filePath}`);
                msg.reply("📄 PDF recibido. Imprimiendo...");

                await sendToPrinter(filePath);
            }

            // Imagen → PDF
            if (media.mimetype.startsWith("image/")) {
                msg.reply("🖼️ Recibí una imagen. Convirtiendo a PDF...");

                const buffer = Buffer.from(media.data, "base64");

                const pdfPath = await imageToPDF(buffer, media.mimetype);

                log.success(`Imagen convertida a PDF: ${pdfPath}`);

                await sendToPrinter(pdfPath);

                msg.reply("🖨️ Imagen convertida y enviada a impresión.");
            }
        }

    } catch (err) {
        log.error(`Error procesando mensaje: ${err.message}`);
        msg.reply("❌ Ocurrió un error procesando tu archivo. Inténtalo nuevamente.");
    }
});

client.initialize();
