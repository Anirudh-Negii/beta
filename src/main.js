import { getSettingsFile, saveApiKey, getApiKey } from "./utils/file.util.js";
import rl from "./utils/readline.js";

async function main() {
  const settings = await getSettingsFile();

  if (!settings.apiKey) {
    const apiKey = await rl.question("Please enter your API key: ");

    await saveApiKey(apiKey);
  }

  const apiKey = await getApiKey();
  console.log("Your API key is:", apiKey);

  rl.close();
}

export default main;
