import { ChatGroq } from "@langchain/groq";
import { getApiKey } from "../../utils/file.util.js";
import { AIMessage } from "langchain";
import { upsertFilesTool } from "../tools/file.tool.js";

// Handles the LLM node logic for the state graph. This function is called when the LLM node is executed in the graph.
export async function LLMNode(state) {
  const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: (await getApiKey()).apiKey,
  });

  const modelWithTools = model.bindTools([upsertFilesTool]);

  const stream = await model.stream(state.messages);

  process.stdout.write("[AI]: ");

  let aiMessage = "";
  for await (const chunk of stream) {
    process.stdout.write(chunk.text);
    aiMessage += chunk.text;  
  }

  process.stdout.write("\n");

  return {
    messages: [...state.messages, new AIMessage(aiMessage)],
  };
}
