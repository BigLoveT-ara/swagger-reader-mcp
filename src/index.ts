#!/usr/bin/env node
// Run with: pnpm tsx src/toolWithSampleServer.ts

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import * as z from 'zod/v4';
import { readSwaggerToolHandler } from './tools/index.js'

const mcpServer = new McpServer({
  name: 'swagger-reader-mcp',
  version: '1.0.0'
});

// Tool that uses LLM sampling to summarize any text
mcpServer.registerTool(
  'read-swagger-doc',
  {
    description: '读取swagger文档的json结构化数据，转换成MD格式文本',
    inputSchema: {
      url: z.string().describe('swagger的远端URL'),
      module: z.string().describe('业务模块名称'),
    }
  },
  readSwaggerToolHandler
);

async function main() {
  // 使用 stderr 输出启动信息，避免被 stdio transport 占用
  console.error('MCP server is starting...');
  const transport = new StdioServerTransport();
  await mcpServer.connect(transport);
  console.error('MCP server is running and ready to accept connections.');
}

main().catch(error => {
  console.error('Server error:', error);
  process.exit(1);
});