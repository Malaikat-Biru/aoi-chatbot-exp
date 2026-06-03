import OpenAI from "openai";
import tokenTracker from "../services/tokenTracker.js";

class AzureOpenAIService {
  constructor() {
    this.client = new OpenAI({
      baseURL: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_API_KEY,
    });

    this.deploymentName =
      process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "DeepSeek-V4-Pro";
    console.log(`✅ DeepSeek client ready (model: ${this.deploymentName})`);
  }

  async chat(messages) {
    try {
      console.log(`🤖 Calling ${this.deploymentName}...`);

      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages,
        max_tokens: 2000,
        temperature: 0.7,
      });

      const answer = response.choices[0].message.content;

      if (response.usage) {
        tokenTracker.track(conversationId, response.usage);
      }

      console.log(`✅ Response received (${answer.length} chars)`);
      return answer;
    } catch (error) {
      console.error("❌ Chat error:", error.message);
      throw error;
    }
  }
}

export default new AzureOpenAIService();
