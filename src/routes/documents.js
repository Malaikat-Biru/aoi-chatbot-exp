import express, { Router } from "express";
import pineconeService from "../services/pineconeService.js";

const routerDocument = Router();

// Store documents metadata (in production, use a database)
const documents = {};

// GET /api/documents - Get all documents
routerDocument.get("/", (req, res) => {
  res.json({
    documents: Object.values(documents),
  });
});

// GET /api/documents/:documentId - Get specific document
routerDocument.get("/:documentId", (req, res) => {
  const doc = documents[req.params.documentId];
  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }
  res.json({ document: doc });
});

// DELETE /api/documents/:documentId - Delete document
routerDocument.delete("/:documentId", async (req, res) => {
  try {
    const documentId = req.params.documentId;

    console.log(`\n🗑️ DELETE REQUEST`);
    console.log(`└─ Document: ${documentId}\n`);

    // Delete from Pinecone
    await pineconeService.deleteDocument(documentId);

    // Delete metadata
    delete documents[documentId];

    console.log(`✅ DELETE COMPLETE\n`);

    res.json({ success: true, message: "Document deleted" });
  } catch (error) {
    console.error("\n❌ DELETE ERROR:", error.message, "\n");
    res.status(500).json({ error: error.message });
  }
});

export default routerDocument;
