const express = require("express");
const cors = require("cors");
const printer = require("pdf-to-printer");
const PDFDocument = require("pdfkit");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use(cors());

app.post("/print", async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "No enviaste texto" });
  }

  // Crear PDF temporal
  const file = `ticket_${Date.now()}.pdf`;
  const doc = new PDFDocument({
    size: [220, 800], // ancho para ticket 80mm
    margin: 10
  });

  doc.pipe(fs.createWriteStream(file));

  doc.fontSize(12);
  doc.text(text, {
    lineGap: 2
  });

  doc.end();

  // Esperar a que el PDF se termine de generar
  setTimeout(async () => {
    try {
      await printer.print(file);
      fs.unlinkSync(file); // borrar PDF
      res.json({ message: "Ticket impreso correctamente" });
    } catch (err) {
      res.status(500).json({ error: err.toString() });
    }
  }, 500);
});

app.listen(9000, () => console.log("Servidor listo en http://localhost:9000"));
