# beta

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?logo=langchain&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036?logoColor=white)


**beta** is an AI-powered CLI agent that interacts with users through the terminal and uses tools to inspect and manage files in the current project.

## Features

- Create or modify files
- Read multiple files in a single batch
- Recursively list files within a directory
- Require user approval before file creation or modification
- Stream AI responses in real time

## Tech Stack

- Node.js
- LangChain & LangGraph 
- Groq API
- Zod
- Axios

## Installation & Setup

```bash
npm install
```

Run the CLI:

```bash
beta
```

On first launch, enter a valid Groq API key when prompted. The key is stored locally in `~/.beta/settings.json`.

## Project Structure

```text
beta/
├── cli.js
├── package.json
├── README.md
└── src/
    ├── main.js
    ├── ai/
    │   ├── graph/
    │   │   ├── graph.js
    │   │   └── node.js
    │   └── tools/
    │       └── file.tool.js
    └── utils/
        ├── constant.js
        ├── file.util.js
        └── readline.js
```

## Usage
Use the CLI to interact with your project files. You can ask the AI to create, modify, or read files, and it will provide suggestions and require your approval before making any changes.
