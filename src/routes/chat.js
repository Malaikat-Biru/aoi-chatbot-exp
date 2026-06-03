import express from "express";
import azureOpenAI from "../services/azureOpenAI.js";
import pineconeService from "../services/pineconeService.js";

const routerChat = express.Router();

// In-memory conversation history (use a real DB in production)
const chatHistories = {};

// POST /api/chat
routerChat.post("/", async (req, res) => {
  try {
    const { documentId, question, conversationId } = req.body;

    if (!documentId || !question) {
      return res.status(400).json({ error: "Missing documentId or question" });
    }

    console.log(`\n💬 CHAT: "${question.substring(0, 60)}"`);

    // Step 1: Search Pinecone with plain text — it handles the embedding
    const similarChunks = await pineconeService.searchSimilar(
      documentId,
      question,
      5,
    );

    if (similarChunks.length === 0) {
      return res.json({
        success: true,
        answer:
          "I couldn't find relevant information in the document for your question.",
        sourceChunks: [],
      });
    }

    // Step 2: Build context from the retrieved chunks
    const context = similarChunks
      .map((chunk, i) => `[Source ${i + 1}]\n${chunk.text}`)
      .join("\n\n");

    // Step 3: Get conversation history
    const history = chatHistories[conversationId] || [];

    // Step 4: Build messages for Azure OpenAI (DeepSeek-V4-Pro)
    const messages = [
      {
        role: "system",
        content: `You are a helpful assistant that answers questions based on the provided document context.
Always base your answers on the context below. If the answer is not found in the context, say so clearly.
Be concise, accurate, and helpful.`,
      },
      ...history,
      {
        role: "user",
        content: `Document context:\n${context}\n\nQuestion: ${question}`,
      },
    ];

    // Step 5: Get response from Azure OpenAI
    const answer = await azureOpenAI.chat(messages);

    // Step 6: Save to conversation history
    if (conversationId) {
      history.push({ role: "user", content: question });
      history.push({ role: "assistant", content: answer });
      // Keep only last 10 exchanges to avoid token overflow
      chatHistories[conversationId] = history.slice(-20);
    }

    console.log(`✅ CHAT COMPLETE\n`);

    res.json({
      success: true,
      answer,
      sourceChunks: similarChunks.map((c) => ({
        text: c.text.substring(0, 200) + "...",
        score: c.score,
      })),
    });
  } catch (error) {
    console.error("❌ Chat error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/chat/history/:conversationId
routerChat.get("/history/:conversationId", (req, res) => {
  const history = chatHistories[req.params.conversationId] || [];
  res.json({ history });
});

export default routerChat;
