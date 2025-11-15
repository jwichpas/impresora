require("./whatsapp.js");
// =========================
// index.js
// =========================
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const PDFDocument = require("pdfkit");
const escpos = require("escpos");
escpos.USB = require("escpos-usb");
require("dotenv").config();



const app = express();
app.use(express.json({ limit: "5mb" }));
app.use(express.text({ type: "*/*" }));
app.use(cors());

const SUMATRA =
  process.env.SUMATRA_PATH || "C:\\Facturacion\\SumatraPDF\\SumatraPDF.exe";
const PRINTER = process.env.PRINTER_NAME || "";
const TMP_DIR = process.env.TMP_DIR || "./tmp";
const PORT = process.env.PORT || 9000;

if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

function createTicketPDF(filePath, ticketData) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: [
          226,
          600 + (ticketData.lines ? ticketData.lines.length * 12 : 0),
        ], // 80mm ~= 226pt
        margins: { top: 10, left: 10, right: 10, bottom: 10 },
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // --- Header ---
      if (ticketData.logoPath && fs.existsSync(ticketData.logoPath)) {
        try {
          doc.image(ticketData.logoPath, { fit: [120, 60], align: "center" });
        } catch (e) {
          console.warn("No se pudo cargar logo:", e.message);
        }
      }

      doc
        .fontSize(12)
        .text(ticketData.header || "TIENDA EJEMPLO", { align: "center" });
      if (ticketData.subheader)
        doc.fontSize(9).text(ticketData.subheader, { align: "center" });

      doc.moveDown(0.2);
      doc.fontSize(9).text("------------------------------------------------", {
        align: "left",
      });

      // --- Items ---
      if (Array.isArray(ticketData.items)) {
        ticketData.items.forEach((item) => {
          // formatea: nombre (max 22 chars) + cantidad x precio derecho
          const name =
            item.name.length > 22 ? item.name.slice(0, 22) + "..." : item.name;
          const left = `${name}`.padEnd(24, " ");
          const right = `${item.qty} x ${Number(item.price).toFixed(
            2
          )}`.padStart(12, " ");
          doc
            .font("Helvetica")
            .fontSize(9)
            .text(left + right);
        });
      }

      doc.moveDown(0.2);
      doc.fontSize(9).text("------------------------------------------------", {
        align: "left",
      });

      // Totals
      if (ticketData.totals) {
        Object.keys(ticketData.totals).forEach((key) => {
          const label = key.toUpperCase();
          const val = ticketData.totals[key];
          const line =
            `${label}`.padEnd(30, " ") +
            `S/ ${Number(val).toFixed(2)}`.padStart(8, " ");
          doc.fontSize(10).text(line);
        });
      }

      doc.moveDown(0.3);
      if (ticketData.footer)
        doc.fontSize(8).text(ticketData.footer, { align: "center" });

      // QR (opcional)
      doc.end();

      stream.on("finish", () => resolve());
      stream.on("error", reject);
    } catch (err) {
      reject(err);
    }
  });
}

function printWithSumatra(pdfPath, printerName) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(pdfPath))
      return reject(new Error("PDF no existe " + pdfPath));

    const sumatra = `"${SUMATRA}"`;
    const printerArg = printerName
      ? `-print-to "${printerName}"`
      : "-print-to-default";
    const cmd = `${sumatra} ${printerArg} -silent "${pdfPath}"`;

    exec(cmd, { timeout: 20000 }, (err, stdout, stderr) => {
      if (err) return reject(err);
      resolve({ stdout, stderr });
    });
  });
}

// Servidor Node para recibir y enviar el texto crudo
app.post("/", async (req, res) => {
  try {
    const rawText = req.body;

    if (!rawText) {
      return res.status(400).json({ error: "Payload vacío" });
    }

    console.log("Payload recibido:", rawText);

    // conectar impresora USB
    const device = new escpos.USB();
    const printer = new escpos.Printer(device);

    device.open(() => {
      // enviar directamente texto ESC/POS
      printer.raw(Buffer.from(rawText, "latin1"));
      printer.cut();
      printer.close();
    });

    res.json({ message: "Impreso correctamente" });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: err.toString() });
  }
});

// Endpoint: genera ticket y lo imprime (body JSON con composición del ticket)
app.post("/print-pdf", async (req, res) => {
  try {
    const ticket = req.body;
    if (!ticket)
      return res.status(400).json({ error: "No se proporcionó contenido" });

    const fileName = `ticket_${Date.now()}.pdf`;
    
    const filePath = path.join(TMP_DIR, fileName);

    await createTicketPDF(filePath, ticket);

    // imprimir
    await printWithSumatra(filePath, PRINTER);

    // opcional: eliminar PDF después de imprimir
    setTimeout(() => {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {}
    }, 2000);

    res.json({ message: "Impreso correctamente", file: fileName });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.toString() });
  }
});

// Endpoint simple: print text -> genera PDF automático con un texto largo
app.post("/print-text", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "No text" });

    const fileName = `ticket_text_${Date.now()}.pdf`;
    const filePath = path.join(TMP_DIR, fileName);

    await createTicketPDF(filePath, { header: "", items: [], footer: text });
    await printWithSumatra(filePath, PRINTER);
    setTimeout(() => {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {}
    }, 2000);

    res.json({ message: "Impreso desde texto" });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

app.post("/upload-and-print", async (req, res) => {
  try {
    const { pdfBase64 } = req.body;

    if (!pdfBase64) {
      return res.status(400).json({ error: "No enviaste PDF base64" });
    }

    const buffer = Buffer.from(pdfBase64, "base64");
    const filePath = path.join(TMP_DIR, `upload_${Date.now()}.pdf`);
    fs.writeFileSync(filePath, buffer);

    await printWithSumatra(filePath, PRINTER);

    res.json({ message: "PDF recibido e impreso", filePath });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

// imprime un PDF que ya existe
// "filePath": "C:/Users/Usuario/Downloads/20100073723-01-F201-0185461.pdf"
app.post("/print-existing-pdf", async (req, res) => {
  try {
    let { filePath } = req.body;
    if (!filePath) return res.status(400).json({ error: "Falta el parámetro filePath" });

    // 1) limpiar / normalizar
    filePath = cleanPath(filePath);

    // 2) resolver ruta absoluta segura
    const resolved = path.isAbsolute(filePath) ? filePath : path.resolve(filePath);

    // DEBUG: opcionalmente loguea para comprobar
    console.log("Resolved path:", resolved);
    console.log("Char codes head:", resolved.split('').slice(0,12).map(c => c.charCodeAt(0)));

    // 3) comprobar existencia
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: "Archivo no encontrado", path: resolved });
    }

    // 4) imprimir con Sumatra
    await printWithSumatra(resolved, PRINTER);
    res.json({ message: "PDF enviado a imprimir", path: resolved });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.toString() });
  }
});

function cleanPath(p) {
  if (!p || typeof p !== 'string') return p;
  // Elimina BOM, marcas LTR/RTL y controles ASCII < 32
  return p.replace(/[\u0000-\u001F\u007F\u00AD\u200E\u200F\u202A-\u202E\uFEFF]/g, '')
          .trim();
}
// Endpoint para listar archivos temporales (útil para debugging)
app.get("/tmp-list", (req, res) => {
  try {
    const files = fs.readdirSync(TMP_DIR).filter((f) => f.endsWith(".pdf"));
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

app.listen(PORT, () =>
  console.log(`Print server listo en http://localhost:${PORT}`)
);
