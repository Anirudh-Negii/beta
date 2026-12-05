import { START, StateGraph, END } from "@langchain/langgraph";
import * as z from "zod";
import { LLMNode, ToolNode } from "./node.js";
import rl from "../../utils/readline.js";
import { HumanMessage, SystemMessage } from "langchain";

const stateFormate = z.object({
  messages: z.array(z.any()),
});

console.log(process.cwd());

const graph = new StateGraph(stateFormate)
  .addNode("LLMNode", LLMNode)
  .addNode("ToolNode", ToolNode)
  .addEdge(START, "LLMNode")
  // Add a conditional edge from LLMNode to ToolNode or END based on whether the last message has tool calls or not
  .addConditionalEdges(
    "LLMNode",
    (state) => {
      const lastMessage = state.messages[state.messages.length - 1];

      if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
        return "ToolNode";
      }

      return "__end__";
    },
    ["ToolNode", "__end__"],
  )
  .addEdge("ToolNode", "LLMNode")
  .compile();

// Initializes the state graph and handles user input
export default async function initGraph() {
  let messages = [
    new SystemMessage(`
      - You always respond in around 50-100 words.
      - This is the absolute path ${process.cwd()}.
    `),
  ];

  while (true) {
    const userInput = await rl.question("[User]: ");

    if (userInput.toLowerCase() === "exit") {
      console.log("Exiting the chat. Goodbye!");
      break;
    }

    messages.push(new HumanMessage(userInput));

    const response = await graph.invoke({ messages });
    messages = response.messages;
  }
}
