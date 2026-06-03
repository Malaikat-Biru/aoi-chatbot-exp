import express from "express";
import multer from "multer";
import { v4 as uuid } from "uuid";
import documentProcessor from "../services/documentProcessor.js";
import pineconeService from "../services/pineconeService.js";

const router = express.Router();

const documents = {};

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const documentId = uuid();
    const { originalname: fileName, mimetype: mimeType } = req.file;

    console.log(`\n📤 UPLOAD: ${fileName} (${documentId})`);

    // Step 1: Extract text and split into chunks
    const processed = await documentProcessor.processDocument(
      req.file.buffer,
      mimeType,
    );

    console.log(
      `✅ Processed: ${processed.chunkCount} chunks, ${processed.characterCount} chars`,
    );

    // Step 2: Store in Pinecone
    await pineconeService.upsertChunks(documentId, processed.chunks);

    // Step 3: Save metadata
    documents[documentId] = {
      id: documentId,
      fileName,
      uploadedAt: new Date(),
      chunkCount: processed.chunkCount,
      characterCount: processed.characterCount,
    };

    console.log(`✅ UPLOAD COMPLETE: ${fileName}\n`);

    res.json({
      success: true,
      documentId,
      fileName,
      chunkCount: processed.chunkCount,
      message: "Document uploaded and processed successfully!",
    });
  } catch (error) {
    console.error("❌ Upload error:", error.message);

    res.status(500).json({
      error: error.message,
    });
  }
});

router.get("/", (req, res) => {
  res.json({
    documents: Object.values(documents),
  });
});

export default router;
