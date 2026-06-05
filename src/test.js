import azureOpenAI from "./services/azureOpenAI.js";

const answer = await azureOpenAI.chat([
  {
    role: "user",
    content: "Hello, who are you?",
  },
]);

console.log(answer);
