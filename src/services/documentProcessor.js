import PDFParser from "pdf2json";

class DocumentProcessor {
  // Extract text from PDF using pdf2json
  extractFromPDF(buffer) {
    return new Promise((resolve, reject) => {
      console.log("📄 Extracting text from PDF...");

      const pdfParser = new PDFParser(null, 1);

      pdfParser.on("pdfParser_dataError", (err) => {
        console.error("❌ PDF parse error:", err.parserError);
        reject(new Error("Failed to parse PDF"));
      });

      pdfParser.on("pdfParser_dataReady", () => {
        // getRawTextContent() returns plain text from the PDF
        const rawText = pdfParser.getRawTextContent();
        // Clean up the text - remove excessive newlines and whitespace
        const text = rawText.replace(/\r\n/g, " ").replace(/\n/g, " ").trim();
        console.log(`✅ Extracted ${text.length} characters from PDF`);
        resolve(text);
      });

      // Parse from buffer
      pdfParser.parseBuffer(buffer);
    });
  }

  // Extract text from plain TXT file
  extractFromText(buffer) {
    console.log("📝 Extracting text from TXT file...");
    const text = buffer.toString("utf-8");
    console.log(`✅ Extracted ${text.length} characters from TXT`);
    return text;
  }

  // Split text into overlapping chunks
  splitIntoChunks(text, chunkSize = 500, overlap = 50) {
    console.log(
      `✂️  Splitting into chunks (size: ${chunkSize} words, overlap: ${overlap})...`,
    );

    const words = text.split(/\s+/).filter((w) => w.length > 0);
    const chunks = [];

    for (let i = 0; i < words.length; i += chunkSize - overlap) {
      const chunk = words.slice(i, i + chunkSize).join(" ");
      if (chunk.trim().length > 0) {
        chunks.push(chunk.trim());
      }
    }

    console.log(`✅ Created ${chunks.length} chunks`);
    return chunks;
  }

  // Main method — takes a file buffer and returns chunks
  async processDocument(buffer, mimeType) {
    console.log(`🔄 Processing document (type: ${mimeType})...`);

    let text;

    if (mimeType === "application/pdf") {
      text = await this.extractFromPDF(buffer);
    } else if (mimeType === "text/plain") {
      text = this.extractFromText(buffer);
    } else {
      throw new Error(
        `Unsupported file type: ${mimeType}. Please upload PDF or TXT.`,
      );
    }

    // Clean extra whitespace
    text = text.replace(/\s+/g, " ").trim();

    if (text.length === 0) {
      throw new Error("No text could be extracted from this file.");
    }

    const chunks = this.splitIntoChunks(text);

    return {
      originalText: text,
      chunks,
      chunkCount: chunks.length,
      characterCount: text.length,
    };
  }
}

export default new DocumentProcessor();
