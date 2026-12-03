// Handles the LLM node logic for the state graph. This function is called when the LLM node is executed in the graph.
export async function LLMNode(state) {
  console.log("LLMNode executed with state:", state);

  return state;
}
