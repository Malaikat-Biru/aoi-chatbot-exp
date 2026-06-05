import { Router } from "express";
import retrievalService from "../services/retrieval.js";
import azureOpenAI from "../services/azureOpenAI.js";

const router = Router();

router.get("/items", (req, res) => {
  const items = retrievalService.getAllData();

  res.json(items);
});

router.get("/items/from/:itemFrom", (req, res) => {
  const { itemFrom } = req.params;
  const item = retrievalService.findItemByFrom(itemFrom);

  if (!item) {
    return res.status(404).json({
      message: "Item not found",
    });
  }

  res.json(item);
});

router.get("/items/:itemName", (req, res) => {
  const { itemName } = req.params;
  const item = retrievalService.findByName(itemName);

  if (!item) {
    return res.status(404).json({
      message: "Item not found",
    });
  }

  res.json(item);
});

router.get("/stats/:statName", (req, res) => {
  const { statName } = req.params;
  const items = retrievalService.findByStat(statName);

  if (!items.length) {
    return res.status(404).json({
      message: "No items found with the specified stat",
    });
  }

  res.json(items);
});

router.post("/", async (req, res) => {
  try {
    const { question } = req.body;
    const context = retrievalService.findRelevantItems(question);
    const answer = await azureOpenAI.generateAnswer(question, context);

    res.json({
      answer,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

export default router;
