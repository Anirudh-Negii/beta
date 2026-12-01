import { getSettingsFile } from "./utils/file.util.js";

async function main() {
  const settings = await getSettingsFile();
  console.log(settings);
}

export default main;
