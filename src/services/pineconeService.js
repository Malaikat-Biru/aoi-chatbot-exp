import { Pinecone } from "@pinecone-database/pinecone";

class PineconeService {
  constructor() {
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    this.indexName = process.env.PINECONE_INDEX_NAME || "notebooklm-chatbot";
    this.index = null;
  }

  // Initialize or create the index with integrated inference
  async initialize() {
    try {
      if (this.index) return;

      console.log("📌 Checking Pinecone index...");

      const existingIndexes = await this.pinecone.listIndexes();
      const indexNames = existingIndexes.indexes?.map((i) => i.name) || [];
      const exists = indexNames.includes(this.indexName);

      if (!exists) {
        console.log(`🆕 Creating new index: ${this.indexName}...`);
        await this.pinecone.createIndexForModel({
          name: this.indexName,
          cloud: "aws",
          region: process.env.PINECONE_ENVIRONMENT || "us-east-1",
          embed: {
            model: "multilingual-e5-large",
            fieldMap: { text: "chunk_text" }, // ← "chunk_text" field gets embedded
          },
          waitUntilReady: true,
        });
        console.log("✅ Index created!");
      } else {
        console.log("✅ Index already exists, connecting...");
      }

      this.index = this.pinecone.index(this.indexName);
      console.log("✅ Pinecone ready!");
    } catch (error) {
      console.error("❌ Pinecone init error:", error.message);
      throw error;
    }
  }

  // Store document chunks — Pinecone auto-embeds the "chunk_text" field
  async upsertChunks(documentId, chunks) {
    try {
      if (!this.index) await this.initialize();

      console.log(
        `💾 Upserting ${chunks.length} chunks for document: ${documentId}`,
      );

      const records = chunks.map((chunk, i) => ({
        id: `${documentId}-chunk-${i}`,
        chunk_text: chunk, // ← this field gets auto-embedded by Pinecone
        documentId: documentId,
        chunkIndex: i,
        timestamp: new Date().toISOString(),
      }));

      // Upsert in batches of 90
      const batchSize = 90;
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        await this.index.upsertRecords({ records: batch }); // ← wrap in { records: }
        console.log(
          `  ✅ Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(records.length / batchSize)} uploaded`,
        );
      }

      console.log(`✅ All ${records.length} chunks stored!`);
      return records.length;
    } catch (error) {
      console.error("❌ Upsert error:", error.message);
      throw error;
    }
  }

  // Search using plain text — Pinecone auto-embeds the query
  async searchSimilar(documentId, queryText, topK = 5) {
    try {
      if (!this.index) await this.initialize();

      console.log(`🔍 Searching: "${queryText.substring(0, 60)}"`);

      const results = await this.index.searchRecords({
        query: {
          inputs: { text: queryText }, // ← plain text, Pinecone embeds automatically
          topK,
          filter: { documentId: { $eq: documentId } },
        },
        fields: ["chunk_text", "documentId", "chunkIndex"],
      });

      const hits = results.result?.hits || [];
      console.log(`✅ Found ${hits.length} relevant chunks`);

      return hits.map((hit) => ({
        id: hit._id,
        score: hit._score,
        text: hit.fields?.chunk_text || "",
        chunkIndex: hit.fields?.chunkIndex,
      }));
    } catch (error) {
      console.error("❌ Search error:", error.message);
      throw error;
    }
  }

  // Delete all chunks for a document
  async deleteDocument(documentId) {
    try {
      if (!this.index) await this.initialize();

      console.log(`🗑️  Deleting document: ${documentId}`);
      await this.index.deleteMany({ documentId: { $eq: documentId } });
      console.log("✅ Document deleted");
    } catch (error) {
      console.error("❌ Delete error:", error.message);
      throw error;
    }
  }
}

export default new PineconeService();
