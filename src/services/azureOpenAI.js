import OpenAI from "openai";
import "dotenv/config";

class AzureOpenAIService {
  constructor() {
    this.client = new OpenAI({
      baseURL: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_API_KEY,
    });

    this.deploymentName =
      process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "DeepSeek-V4-Pro";
  }

  async chat(messages) {
    try {
      const response = await this.client.chat.completions.create({
        model: this.deploymentName,
        messages,
        max_tokens: 2000,
        temperature: 0.7,
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error("❌ Chat error:", error.message);
    }
  }

  async generateAnswer(question, context) {
    const messages = [
      {
        role: "system",
        content: `
You are a Toram Online assistant.

Answer ONLY using the provided context.

If the answer cannot be found in the context,
say "I couldn't find that information in the database."
`,
      },
      {
        role: "user",
        content: `
Context:
${JSON.stringify(context, null, 2)}

Question:
${question}
`,
      },
    ];

    return await this.chat(messages);
  }
}

export default new AzureOpenAIService();
