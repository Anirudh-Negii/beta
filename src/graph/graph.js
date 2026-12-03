import { START, StateGraph, END } from "@langchain/langgraph";
import * as z from "zod";
import { LLMNode } from "./node.js";
import rl from "../utils/readline.js";
import { HumanMessage, AIMessage } from "langchain";

const stateFormate = z.object({
  messages: z.array(z.any()),
});

const graph = new StateGraph(stateFormate)
  .addNode("LLMNode", LLMNode)
  .addEdge(START, "LLMNode")
  .addEdge("LLMNode", END)
  .compile();

// Initializes the state graph and handles user input
export default async function initGraph() {
  while (true) {
    const userInput = await rl.question("[User]: ");
    const response = await graph.invoke({
      messages: [new HumanMessage(userInput)],
    });

    console.log("[AI]: ", response);
  }
}
