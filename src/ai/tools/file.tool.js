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

// List all the folder(recursively) and files in the current folder (ignore folders like node_modules, .git, etc.)
export const listFiles = tool(
  async function ({ folder }) {
    const results = [];
    async function traverse(currentFolder) {
      const entries = await fs.readdir(currentFolder, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = `${currentFolder}/${entry.name}`;
        if (entry.isDirectory()) {
          if (entry.name !== "node_modules" || entry.name !== ".git") continue;
          await traverse(fullPath);
        } else {
          results.push(fullPath);
        }
      }
    }
    await traverse(folder);
    return JSON.stringify(results);
  },
  {
    name: "listFiles",
    description:
      "List all the folder(recursively) and files in the current folder (ignore folders like node_modules, .git, etc.)",
    schema: z.object({
      folder: z.string().describe("absolute path of the folder to be listed."),
    }),
  },
);

// Read the content of multiple files at once
export const readFiles = tool(
  async function ({ paths }) {
    const results = await Promise.all(
      files.map(async (path) => {
        const content = await fs.readFile(file.path, "utf-8");
        return { path: file.path, content };
      }),
    );
    return JSON.stringify(results);
  },
  {
    name: "readFiles",
    description: "Read the content of multiple files at once.",
    schema: z.object({
      files: z.array(
        z.object({
          path: z.string().describe("absolute path of the file to be read."),
        }),
      ),
    }),
  },
);
