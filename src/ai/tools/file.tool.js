import { tool } from "langchain";
import * as z from "zod";
import fs from "node:fs/promises";

// Create/Update multiple files at once (create one if they don't exist)
export const upsertFiles = tool(
  async function ({ files }) {
    await Promise.all(
      files.map(async (file) => {
        return await fs.writeFile(file.path, file.content);
      }),
    );
    return "File created successfully.";
  },
  {
    name: "upsertFiles",
    description:
      "Create or update multiple files at once. If a file doesn't exist, it will be created.",
    schema: z.object({
      files: z.array(
        z.object({
          path: z
            .string()
            .describe("absolute path of the file to be created or updated."),
          content: z
            .string()
            .describe("The content of the file to be created or updated."),
        }),
      ),
    }),
  },
);
