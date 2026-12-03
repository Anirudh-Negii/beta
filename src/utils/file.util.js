import fs from "fs/promises";
import { CONFIG_DIR, HOME_DIR } from "./constant.js";
import path from "path";
import axios from "axios";

// Return the content of the settings file (create if it doesn't exist)
export async function getSettingsFile() {
  // Ensure the config directory exists
  try {
    await fs.access(CONFIG_DIR);
  } catch (error) {
    await fs.mkdir(CONFIG_DIR, { recursive: true });
  }

  const settingsFilePath = path.join(CONFIG_DIR, "settings.json");

  // Check if the settings file exists, if not create it with an empty object
  try {
    await fs.access(settingsFilePath);
    const content = await fs.readFile(settingsFilePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    await fs.writeFile(settingsFilePath, JSON.stringify({}));
    return {};
  }
}

// Save API key to the settings file
export async function saveApiKey(apiKey) {
  const settingsFilePath = path.join(CONFIG_DIR, "settings.json");
  const settingsContent = await getSettingsFile();

  await fs.writeFile(
    settingsFilePath,
    JSON.stringify({
      ...settingsContent,
      apiKey,
    }),
  );
}

// Get the API key from the settings file
export async function getApiKey() {
  const settings = await getSettingsFile();
  const apiKey = settings.apiKey || null;
  if (!apiKey) {
    return {
      error: "API key not found in settings file",
    };
  }

  // Validate the API key by making a request to the Groq API
  try {
    const response = await axios.get("https://api.groq.com/openai/v1/models", {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
    });
    return {
      apiKey,
    };
  } catch (error) {
    return {
      error: "Invalid API key",
    };
  }
}
