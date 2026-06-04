import { Router } from "express";
import tokenTracker from "../services/tokenTracker.js";

const router = Router();

// GET /api/stats — view all token usage and cost
router.get("/", (req, res) => {
  const stats = tokenTracker.getStats();

  // Also format a readable cost estimate
  const perDayCost = stats.total.costUSD.toFixed(6);
  const estimatedMonth = (stats.total.costUSD * 30).toFixed(4);

  res.json({
    ...stats,
    estimates: {
      currentSessionCost: `$${perDayCost}`,
      projectedMonthlyIfSamePace: `$${estimatedMonth}`,
    },
  });
});

// DELETE /api/stats/reset — reset all counters
router.delete("/reset", (req, res) => {
  tokenTracker.reset();
  res.json({ success: true, message: "Stats reset!" });
});

export default router;
