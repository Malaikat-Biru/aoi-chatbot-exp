// DeepSeek V4-Pro pricing (as of May 2026)
const PRICING = {
  input: 0.435 / 1_000_000, // $0.435 per 1M input tokens
  output: 0.87 / 1_000_000, // $0.870 per 1M output tokens
};

class TokenTracker {
  constructor() {
    this.sessions = {}; // per-conversation stats
    this.total = {
      requests: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      costUSD: 0,
    };
  }

  // Call this after every Azure OpenAI response
  track(conversationId, usage) {
    const { prompt_tokens, completion_tokens, total_tokens } = usage;

    const inputCost = prompt_tokens * PRICING.input;
    const outputCost = completion_tokens * PRICING.output;
    const totalCost = inputCost + outputCost;

    // Update global totals
    this.total.requests++;
    this.total.inputTokens += prompt_tokens;
    this.total.outputTokens += completion_tokens;
    this.total.totalTokens += total_tokens;
    this.total.costUSD += totalCost;

    // Update per-conversation stats
    if (conversationId) {
      if (!this.sessions[conversationId]) {
        this.sessions[conversationId] = {
          requests: 0,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          costUSD: 0,
          startedAt: new Date().toISOString(),
        };
      }
      const s = this.sessions[conversationId];
      s.requests++;
      s.inputTokens += prompt_tokens;
      s.outputTokens += completion_tokens;
      s.totalTokens += total_tokens;
      s.costUSD += totalCost;
    }

    // Log nicely to console
    console.log(`\n💰 TOKEN USAGE`);
    console.log(
      `   Input  : ${prompt_tokens.toLocaleString()} tokens  ($${inputCost.toFixed(6)})`,
    );
    console.log(
      `   Output : ${completion_tokens.toLocaleString()} tokens  ($${outputCost.toFixed(6)})`,
    );
    console.log(
      `   Total  : ${total_tokens.toLocaleString()} tokens  ($${totalCost.toFixed(6)})`,
    );
    console.log(`   ─────────────────────────────────────────`);
    console.log(
      `   All-time cost: $${this.total.costUSD.toFixed(6)} (${this.total.requests} requests)\n`,
    );

    return {
      prompt_tokens,
      completion_tokens,
      total_tokens,
      costUSD: totalCost,
    };
  }

  // Get full stats summary
  getStats() {
    return {
      model: "DeepSeek-V4-Pro",
      pricing: {
        inputPer1MTokens: "$0.435",
        outputPer1MTokens: "$0.870",
      },
      total: {
        ...this.total,
        costUSD: parseFloat(this.total.costUSD.toFixed(6)),
      },
      sessions: Object.entries(this.sessions).map(([id, s]) => ({
        conversationId: id,
        ...s,
        costUSD: parseFloat(s.costUSD.toFixed(6)),
      })),
    };
  }

  // Reset all stats
  reset() {
    this.sessions = {};
    this.total = {
      requests: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      costUSD: 0,
    };
    console.log("🔄 Token tracker reset");
  }
}

export default new TokenTracker();
