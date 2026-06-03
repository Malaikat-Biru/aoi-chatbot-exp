import { AzureOpenAI } from "openai";

class AzureOpenAIService {
  constructor() {
    this.client = new AzureOpenAI({
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      apiVersion: "2025-04-01-preview",
    });
    this.deploymentName =
      process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "DeepSeek-V4-Pro";
    console.log(`✅ Azure OpenAI ready (deployment: ${this.deploymentName})`);
  }

  // Chat completion — send messages, get answer back
  async chat(messages) {
    try {
      console.log("🤖 Calling Azure OpenAI (DeepSeek-V4-Pro)...");
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages,
        max_tokens: 2000,
        temperature: 0.7,
      });
      const answer = response.choices[0].message.content;
      console.log(`✅ Response received (${answer.length} chars)`);
      return answer;
    } catch (error) {
      console.error("❌ Chat error:", error.message);
      throw error;
    }
  }
}

export default new AzureOpenAIService();
