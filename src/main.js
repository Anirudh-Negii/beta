import { getSettingsFile, saveApiKey, getApiKey } from "./utils/file.util.js";
import rl from "./utils/readline.js";
import initGraph from "../src/ai/graph/graph.js";

async function main() {
  const settings = await getSettingsFile();

  if (!settings.apiKey) {
    const apiKey = await rl.question("Please enter your API key: ");
    await saveApiKey(apiKey);
  }

  const response = await getApiKey();

  if (response.error) {
    console.error("Invalid or Expired API key.");
    const apiKey = await rl.question("Please enter a valid API key: ");
    await saveApiKey(apiKey);
    return main(); // Retry after saving the new API key
  }

  const apiKey = response.apiKey;

  await initGraph(); 

  rl.close();
}

export default main;
