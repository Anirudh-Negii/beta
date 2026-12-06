import { ChatGroq } from "@langchain/groq";
import { getApiKey } from "../../utils/file.util.js";
import { upsertFiles, readFiles, listFiles } from "../tools/file.tool.js";
import * as fileTools from "../tools/file.tool.js";
import { ToolMessage } from "langchain";
import rl from "../../utils/readline.js";

// Handles the LLM node logic for the state graph. This function is called when the LLM node is executed in the graph.
export async function LLMNode(state) {
  const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: (await getApiKey()).apiKey,
  });

  const modelWithTools = model.bindTools([upsertFiles, readFiles, listFiles]);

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

  const toolResults = [];

  for (const toolCall of toolCalls) {
    switch (toolCall.name) {
      case "upsertFiles":
        process.stdout.write(
          `[Tool]: Updating/Creating files ${JSON.stringify(toolCall.args.files.map((f) => f.path).join(", "))}\n`,
        );
        const userInput = await rl.question("Do you want to proceed? (yes/no): ");
        if (userInput.toLowerCase() !== "yes") {
          process.stdout.write("Aborting file operation.\n");
          return new ToolMessage({
            content: "File operation aborted by the user.",
            tool_call_id: toolCall.id,
          });
        }
        const result = await fileTools.upsertFiles.invoke(toolCall);
        toolResults.push(result);
        break;
      case "readFiles":
        process.stdout.write(
          `[Tool]: Reading files ${JSON.stringify(toolCall.args.paths.join(", "))}\n`,
        );
        const readResult = await fileTools.readFiles.invoke(toolCall);
        toolResults.push(readResult);
        break;
      case "listFiles":
        process.stdout.write(
          `[Tool]: Listing files in folder ${toolCall.args.folder}\n`,
        );
        const listResult = await fileTools.listFiles.invoke(toolCall);
        toolResults.push(listResult);
        break;
      default:
        process.stdout.write(`[Tool]: Unknown tool ${toolCall.name}\n`);
        break;
    }
  }

  return {
    messages: [...state.messages, ...toolResults],
  };
}
