#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// 创建一个服务器实例
const server = new Server(
  {
    name: "swagger-reader-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      resources: {}, // 支持资源能力
      tools: {},     // 支持工具能力
    },
  }
);

// 定义可用的工具列表
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "echo",
        description: "返回输入的消息",
        inputSchema: {
          type: "object",
          properties: {
            message: {
              type: "string",
              description: "要回显的消息",
            },
          },
          required: ["message"],
        },
      },
    ],
  };
});

// 处理工具调用
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "echo") {
    const message = request.params.arguments?.message;
    return {
      content: [
        {
          type: "text",
          text: `你输入的是: ${message}`,
        },
      ],
    };
  }
  throw new Error(`未知工具: ${request.params.name}`);
});


// 启动服务器，使用标准输入/输出作为传输层
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP 服务器已启动，等待客户端连接...");
}

main().catch((error) => {
  console.error("服务器启动失败:", error);
  process.exit(1);
});