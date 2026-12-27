/**
 * 模型配置
 * 定义所有支持的模型及其映射关系
 */

export interface ModelInfo {
  id: string; // Anthropic 格式的模型 ID
  object: 'model';
  created: number; // Unix 时间戳
  owned_by: string;
  siderModel?: string; // 对应的 Sider 模型（如果有映射）
}

/**
 * 支持的模型列表
 * 按照 OpenAI API 格式定义
 */
export const SUPPORTED_MODELS: ModelInfo[] = [
  // GPT 系列
  'gpt-5.4-mini',
  'gpt-5.4-think',
  'gpt-5.5',
  'gpt-5.5-think',
  'gpt-5.6-sol',
  'gpt-5.6-sol-think',
  'gpt-5.6-terra',
  'gpt-5.6-terra-think',
  'gpt-5.6-luna',
  'gpt-5.6-luna-think',
  'gpt-6-astra',
  'gpt-6-sol-think',
  'gpt-6-luna-think',
  'gpt-4.1-mini',
  'gpt-6-luna',
  'gpt-6.1-sol',
  'gpt-6.1-terra',
  'gpt-4.1',
  'gpt-5',
  'gpt-5-mini',
  'gpt-5.1',
  'gpt-5.1-think',
  'gpt-6.2-sol',
  'gpt-6.2-astra',
  'gpt-6.3-astra',
  'gpt-5.2',
  'gpt-5.2-think',
  'gpt-5.3',
  'gpt-5.4',
  'o4-mini',
  'o3',
  'o1',
  'o3-mini',
  'gpt-4o',
  'gpt-4o-mini',
  'gpt-4.5',
  'o1-mini',
  'gpt-4',

  // Claude 系列
  'claude-opus-4.8',
  'claude-opus-4.8-think',
  'claude-opus-5',
  'claude-opus-5-think',
  'claude-fable-5.1',
  'claude-fable-5.1-think',
  'claude-sonnet-4.6',
  'claude-sonnet-4.6-think',
  'claude-sonnet-5',
  'claude-sonnet-5-think',
  'claude-haiku-4.5',
  'claude-haiku-4.5-think',
  'claude-haiku-5.5',
  'claude-opus-5.5',
  'claude-sonnet-5.5',
  'claude-4.1-opus',
  'claude-4.1-opus-think',
  'claude-4-opus',
  'claude-4-opus-think',
  'claude-3-opus',
  'claude-opus-5.6',
  'claude-fable-5',
  'claude-fable-5-think',
  'claude-fable-5.2',
  'claude-3.5-sonnet',
  'claude-3.7-sonnet',
  'claude-3.7-sonnet-think',
  'claude-4-sonnet',
  'claude-4-sonnet-think',
  'claude-4.5-sonnet',
  'claude-4.5-sonnet-think',
  'claude-sonnet-5.6',
  'claude-3-haiku',
  'claude-3.5-haiku',

  // Gemini 系列
  'gemini-2.5-pro',
  'gemini-2.5-pro-think',
  'gemini-2.5-flash-think',
  'gemini-3.0-flash',
  'gemini-3.0-flash-think',
  'gemini-3.5-flash',
  'gemini-3.5-flash-think',
  'gemini-3.6-flash',
  'gemini-3.6-flash-think',
  'gemini-3.8-flash',
  'gemini-3.8-flash-think',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash-lite-think',
  'gemini-3.0-pro',
  'gemini-3.1-pro',
  'gemini-3.0-pro-think',
  'gemini-3.1-pro-think',
  'gemini-4-argon',
  'gemini-4-argon-think',
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',

  // DeepSeek 系列
  'deepseek-v4-flash',
  'deepseek-v4-flash-think',
  'deepseek-v4-pro',
  'deepseek-v4-pro-think',
  'deepseek-v3.1',
  'deepseek-v3.1-think',
  'deepseek-reasoner',
  'deepseek-v3.2',
  'deepseek-v3.2-think',
  'deepseek-r1-distill-llama-70b',
  'deepseek-chat',

  // 其他模型
  'grok-4',
  'grok-4.6',
  'glm-5',
  'glm-5-think',
  'qwen3.8-max',
  'kimi-k3',
  'llama-3.1-405b',
  'glm-5.3-flash',
  'qwen3.8-max-think',
  'qwen3-max',
  'qwen3-max-think',

  // 默认智能路由
  'sider',
].map(id => ({
  id,
  object: 'model' as const,
  created: 1677649963,
  owned_by: 'anthropic',
  siderModel: id,
}));

/**
 * 模型映射表：Anthropic → Sider
 */
export const MODEL_MAP: Record<string, string> = SUPPORTED_MODELS.reduce((acc, model) => {
  if (model.siderModel) {
    acc[model.id.toLowerCase()] = model.siderModel;
  }
  return acc;
}, {} as Record<string, string>);

/**
 * 获取所有支持的模型列表
 */
export function getAllModels(): ModelInfo[] {
  return SUPPORTED_MODELS;
}

/**
 * 根据 ID 获取模型信息
 */
export function getModelById(id: string): ModelInfo | undefined {
  return SUPPORTED_MODELS.find(m => m.id.toLowerCase() === id.toLowerCase());
}

/**
 * 映射模型名称：Anthropic → Sider
 */
export function mapModelName(anthropicModel: string): string {
  // 查找映射
  const mapped = MODEL_MAP[anthropicModel.toLowerCase()];
  if (mapped) {
    return mapped;
  }

  // 如果包含 think，直接使用
  if (anthropicModel.includes('think')) {
    return anthropicModel;
  }

  // 默认返回 claude-4.5-sonnet
  console.warn('Unknown model, using default:', {
    requested: anthropicModel,
    fallback: 'claude-4.5-sonnet',
  });

  return 'claude-4.5-sonnet';
}

/**
 * 检查模型是否支持
 */
export function isModelSupported(modelId: string): boolean {
  return !!getModelById(modelId);
}
