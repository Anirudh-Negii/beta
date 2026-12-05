import { ChatGroq } from "@langchain/groq";
import { getApiKey } from "../../utils/file.util.js";
import { upsertFiles } from "../tools/file.tool.js";
import * as fileTools from "../tools/file.tool.js";

// Handles the LLM node logic for the state graph. This function is called when the LLM node is executed in the graph.
export async function LLMNode(state) {
  const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: (await getApiKey()).apiKey,
  });

  const modelWithTools = model.bindTools([upsertFiles]);

  const stream = await modelWithTools.stream(state.messages);

  process.stdout.write("[AI]: ");

  let aiMessage = null;
  for await (const chunk of stream) {
    process.stdout.write(chunk.text);
    if (!aiMessage) aiMessage = chunk;
    else aiMessage = aiMessage.concat(chunk);
  }

  process.stdout.write("\n");

  return {
    messages: [...state.messages, aiMessage],
  };
}

// Handle the tool calls from the AI.
export async function ToolNode(state, config) {
  const messages = state.messages;
  const lastMessage = state.messages[state.messages.length - 1];
  const toolCalls = lastMessage.tool_calls;

  const toolResults = await Promise.all(
    toolCalls.map(async (toolCall) => {
      return await fileTools[toolCall.name].invoke(toolCall);
    }),
  );

  return {
    messages: [...state.messages, ...toolResults],
  };
}
