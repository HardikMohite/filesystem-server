#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as fs from 'fs/promises';
import * as path from 'path';

// Create an MCP server
const server = new McpServer({
  name: "filesystem-server",
  version: "0.1.0"
});

// Tool to list files in a directory
server.tool(
  "list_files_mcp",
  {
    directoryPath: z.string().describe("Path to the directory to list"),
  },
  async ({ directoryPath }) => {
    try {
      const files = await fs.readdir(directoryPath);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(files, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error listing files: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool to read file content
server.tool(
  "read_file_mcp",
  {
    filePath: z.string().describe("Path to the file to read"),
  },\n  async ({ filePath }) => {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return {
        content: [
          {
            type: "text",
            text: content,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error reading file: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool to write content to a file
server.tool(
  "write_file_mcp",
  {
    filePath: z.string().describe("Path to the file to write"),
    content: z.string().describe("Content to write to the file"),
  },
  async ({ filePath, content }) => {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content);
      return {
        content: [
          {
            type: "text",
            text: `File written successfully to ${filePath}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error writing file: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool to delete a file or empty directory
server.tool(
  "delete_path_mcp",
  {
    pathToDelete: z.string().describe("Path to the file or empty directory to delete"),
  },
  async ({ pathToDelete }) => {
    try {
      const stats = await fs.stat(pathToDelete);
      if (stats.isDirectory()) {
        await fs.rmdir(pathToDelete);
        return {
          content: [
            {
              type: "text",
              text: `Directory deleted successfully: ${pathToDelete}`,
            },
          ],
        };
      } else {
        await fs.unlink(pathToDelete);
        return {
          content: [
            {
              type: "text",
              text: `File deleted successfully: ${pathToDelete}`,
            },
          ],
        };
      }
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error deleting path: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Filesystem MCP server running on stdio");
