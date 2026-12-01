import fs from "fs/promises";
import { CONFIG_DIR, HOME_DIR } from "./constant.js";
import path from "path";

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
  } catch (error) {
    await fs.writeFile(settingsFilePath, JSON.stringify({}));
    return {};
  }
}
