import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

interface SwaggerSpec {
  openapi?: string;
  swagger?: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  tags?: Array<{ name: string; description?: string }>;
  paths: Record<string, any>;
  components?: {
    schemas?: Record<string, any>;
  };
  definitions?: Record<string, any>;
}

/**
 * 从 Swagger spec 中提取所有可用的模块（tags）名称
 */
function getAvailableModules(spec: SwaggerSpec): string[] {
  if (!spec.tags || spec.tags.length === 0) {
    return [];
  }
  return spec.tags.map(tag => tag.name);
}

/**
 * 获取 schemas 对象（兼容 OpenAPI 3.0 和 Swagger 2.0）
 */
function getSchemas(spec: SwaggerSpec): Record<string, any> {
  return spec.components?.schemas || spec.definitions || {};
}

/**
 * 将 JSON Schema 转换为 MD 表格格式
 */
function schemaToMdTable(schema: any, level: number = 0): string {
  if (!schema || typeof schema !== 'object') {
    return '';
  }

  const lines: string[] = [];
  const properties = schema.properties || {};

  const headers = ['| Field | Type | Required | Description |', '|-------|------|----------|-------------|'];

  for (const [key, value] of Object.entries(properties)) {
    const prop = value as any;
    const type = prop.type || (prop.$ref ? extractRefType(prop.$ref) : 'object');
    const required = schema.required?.includes(key) ? 'Yes' : 'No';
    const description = prop.description || '-';

    lines.push(`| ${key} | ${type} | ${required} | ${description} |`);
  }

  if (lines.length > 0) {
    return [...headers, ...lines].join('\n');
  }
  return '';
}

/**
 * 从 $ref 中提取类型名称
 */
function extractRefType(ref: string): string {
  const parts = ref.split('/');
  return parts[parts.length - 1];
}

/**
 * 将 schema 转换为 JSON 格式展示
 */
function schemaToJsonDisplay(schema: any, schemas: Record<string, any>): any {
  if (!schema) return null;

  // 处理 $ref
  if (schema.$ref) {
    const refType = extractRefType(schema.$ref);
    return schemas[refType] || schema;
  }

  // 处理 allOf / oneOf / anyOf
  if (schema.allOf) {
    const merged: any = {};
    for (const item of schema.allOf) {
      const resolved = schemaToJsonDisplay(item, schemas);
      Object.assign(merged, resolved);
    }
    return merged;
  }

  return schema;
}

/**
 * 生成单个 API 的 MD 描述
 */
function generateApiMd(
  path: string,
  method: string,
  operation: any,
  schemas: Record<string, any>
): string {
  const lines: string[] = [];

  // 方法和 URL
  lines.push(`### ${method.toUpperCase()} \`${path}\``);
  lines.push('');

  // 描述
  if (operation.summary) {
    lines.push(`**${operation.summary}**`);
    lines.push('');
  }
  if (operation.description) {
    lines.push(operation.description);
    lines.push('');
  }

  // 参数
  if (operation.parameters && operation.parameters.length > 0) {
    lines.push('**Parameters:**');
    lines.push('| Name | In | Type | Required | Description |');
    lines.push('|------|-----|------|----------|-------------|');

    for (const param of operation.parameters) {
      const type = param.schema?.type || param.type || 'string';
      const required = param.required ? 'Yes' : 'No';
      const description = param.description || '-';
      lines.push(`| ${param.name} | ${param.in} | ${type} | ${required} | ${description} |`);
    }
    lines.push('');
  }

  // Request Body
  if (operation.requestBody) {
    lines.push('**Request Body:**');
    const content = operation.requestBody.content || {};
    const jsonContent = content['application/json'] || content['*/*'] || {};
    const reqSchema = jsonContent.schema;

    if (reqSchema) {
      const resolvedSchema = schemaToJsonDisplay(reqSchema, schemas);
      const tableMd = schemaToMdTable(resolvedSchema);
      if (tableMd) {
        lines.push(tableMd);
      } else {
        lines.push('```json');
        lines.push(JSON.stringify(resolvedSchema, null, 2));
        lines.push('```');
      }
    }
    lines.push('');
  }

  // Responses
  if (operation.responses) {
    lines.push('**Responses:**');

    for (const [statusCode, response] of Object.entries(operation.responses)) {
      const resp = response as any;
      lines.push(`- **${statusCode}**: ${resp.description || ''}`);

      if (resp.content) {
        const jsonContent = resp.content['application/json'] || resp.content['*/*'];
        if (jsonContent?.schema) {
          const respSchema = schemaToJsonDisplay(jsonContent.schema, schemas);
          const tableMd = schemaToMdTable(respSchema);
          if (tableMd) {
            lines.push('  ' + tableMd);
          }
        }
      } else if (resp.schema) {
        // Swagger 2.0 格式
        const respSchema = schemaToJsonDisplay(resp.schema, schemas);
        const tableMd = schemaToMdTable(respSchema);
        if (tableMd) {
          lines.push('  ' + tableMd);
        }
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 读取 Swagger/OpenAPI 规范文件的工具 handler
 */
export const readSwaggerToolHandler = async (params: {
  url: string;
  module?: string;
}): Promise<CallToolResult> => {
  try {
    const { url, module } = params;

    let content: string;

    // 判断是 URL 还是本地文件
    if (url.startsWith("http://") || url.startsWith("https://")) {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`无法获取文件：${response.status} ${response.statusText}`);
      }
      content = await response.text();
    } else {
      // 本地文件路径
      const fs = await import("fs");
      const path = await import("path");

      const resolvedPath = path.resolve(url);
      if (!fs.existsSync(resolvedPath)) {
        throw new Error(`文件不存在：${resolvedPath}`);
      }
      content = fs.readFileSync(resolvedPath, "utf-8");
    }

    // 解析 JSON 或 YAML
    let spec: SwaggerSpec;
    if (
      url.endsWith(".yaml") ||
      url.endsWith(".yml") ||
      !content.trim().startsWith("{")
    ) {
      // YAML 解析
      const yaml = await import("js-yaml");
      spec = yaml.load(content) as SwaggerSpec;
    } else {
      // JSON 解析
      spec = JSON.parse(content);
    }

    // 获取所有可用的模块
    const availableModules = getAvailableModules(spec);
    const schemas = getSchemas(spec);

    // 处理 module 参数
    let targetModules: string[] | null = null;

    if (module && module !== 'all') {
      // 检查是否有完全匹配的模块
      const matchedModule = availableModules.find(m => m === module);

      if (!matchedModule) {
        // 没有匹配，返回所有可用模块让用户选择
        return {
          content: [
            {
              type: "text" as const,
              text: `没有找到匹配的模块："${module}"\n\n可用的模块有:\n${availableModules.map(m => `- ${m}`).join('\n')}\n\n请指定正确的模块名称，或使用 "all" 获取全部。`,
            },
          ],
          isError: true,
        };
      }

      targetModules = [matchedModule];
    }

    // 生成 MD 输出
    const lines: string[] = [];

    // 标题
    lines.push(`# ${spec.info.title}`);
    lines.push('');
    if (spec.info.description) {
      lines.push(spec.info.description);
      lines.push('');
    }
    lines.push(`**Version:** ${spec.info.version}`);
    lines.push('');

    // 按模块组织 API
    const moduleApis: Record<string, Array<{ path: string; method: string; operation: any }>> = {};

    // 初始化所有模块
    if (targetModules) {
      for (const m of targetModules) {
        moduleApis[m] = [];
      }
    } else if (availableModules.length > 0) {
      for (const m of availableModules) {
        moduleApis[m] = [];
      }
    } else {
      // 没有 tags 的情况
      moduleApis['default'] = [];
    }

    // 遍历所有 paths，分配到对应模块
    for (const [path, pathItem] of Object.entries(spec.paths)) {
      for (const method of ['get', 'post', 'put', 'patch', 'delete', 'options', 'head']) {
        const operation = pathItem[method];
        if (!operation) continue;

        // 获取操作的 tags
        const opTags = operation.tags || [];

        if (targetModules) {
          // 只收集目标模块的 API
          for (const tag of opTags) {
            if (targetModules.includes(tag) && moduleApis[tag]) {
              moduleApis[tag].push({ path, method, operation });
            }
          }
        } else if (availableModules.length > 0) {
          // 按 tags 分配
          if (opTags.length > 0) {
            for (const tag of opTags) {
              if (moduleApis[tag]) {
                moduleApis[tag].push({ path, method, operation });
              }
            }
          } else {
            moduleApis['default'].push({ path, method, operation });
          }
        } else {
          // 没有 tags 的情况
          moduleApis['default'].push({ path, method, operation });
        }
      }
    }

    // 输出每个模块的 API
    const tagDescriptions: Record<string, string | undefined> = {};
    spec.tags?.forEach(tag => {
      tagDescriptions[tag.name] = tag.description;
    });

    for (const [moduleName, apis] of Object.entries(moduleApis)) {
      if (apis.length === 0) continue;

      lines.push(`## ${moduleName}`);
      lines.push('');

      if (tagDescriptions[moduleName]) {
        lines.push(tagDescriptions[moduleName]);
        lines.push('');
      }

      // 输出 API 列表
      for (const { path, method, operation } of apis) {
        lines.push(generateApiMd(path, method, operation, schemas));
      }
    }

    return {
      content: [
        {
          type: "text" as const,
          text: lines.join('\n'),
        },
      ],
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "未知错误";
    return {
      content: [
        {
          type: "text" as const,
          text: `读取 Swagger 文件失败：${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
};