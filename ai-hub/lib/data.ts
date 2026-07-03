export interface Model {
  id: string;
  name: string;
  developer: string;
  description: string;
  category: 'models' | 'agents' | 'mcp' | 'skills';
  type: string;
  tags: string[];
  specs: {
    contextWindow?: number;
    vision?: boolean;
    reasoning?: boolean;
    coding?: boolean;
    functionCalling?: boolean;
    agentSupport?: boolean;
    openSource?: boolean;
    local?: boolean;
    cloud?: boolean;
    vramRequired?: string;
    price?: string;
  };
  installCommand: string;
  documentation: string;
  github?: string;
  pros: string[];
  cons: string[];
  bestFor: string[];
  rating: number;
  downloads?: number;
}

export const models: Model[] = [
  {
    id: 'claude-opus-4-8',
    name: 'Claude 4.8 (Opus)',
    developer: 'Anthropic',
    description: 'Advanced reasoning model with extended thinking, perfect for complex tasks and research.',
    category: 'models',
    type: 'Foundation Model',
    tags: ['reasoning', 'coding', 'vision', 'cloud', 'multimodal'],
    specs: {
      contextWindow: 200000,
      vision: true,
      reasoning: true,
      coding: true,
      functionCalling: true,
      agentSupport: true,
      openSource: false,
      local: false,
      cloud: true,
      price: '$3-$15 per 1M tokens',
    },
    installCommand: 'pip install anthropic',
    documentation: 'https://docs.anthropic.com',
    github: 'https://github.com/anthropics/anthropic-sdk',
    pros: [
      'Extended thinking for complex reasoning',
      'Exceptional coding ability',
      'Strong multimodal understanding',
      'Reliable function calling',
    ],
    cons: ['Cloud-only', 'Higher cost than smaller models', 'Rate limits'],
    bestFor: ['Research', 'Complex coding tasks', 'Document analysis', 'Agent building'],
    rating: 4.9,
    downloads: 50000,
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    developer: 'OpenAI',
    description: 'Powerful multimodal model with vision and 128K context window.',
    category: 'models',
    type: 'Foundation Model',
    tags: ['vision', 'coding', 'cloud', 'multimodal', 'fast'],
    specs: {
      contextWindow: 128000,
      vision: true,
      reasoning: false,
      coding: true,
      functionCalling: true,
      agentSupport: true,
      openSource: false,
      local: false,
      cloud: true,
      price: '$10-$30 per 1M tokens',
    },
    installCommand: 'pip install openai',
    documentation: 'https://platform.openai.com/docs',
    github: 'https://github.com/openai/openai-python',
    pros: ['Strong vision capabilities', 'Fast processing', 'Wide ecosystem', 'Reliable'],
    cons: ['Expensive', 'Cloud-only', 'Limited reasoning'],
    bestFor: ['Image analysis', 'General tasks', 'Production apps', 'API integration'],
    rating: 4.7,
    downloads: 80000,
  },
  {
    id: 'llama-2-70b',
    name: 'Llama 2 70B',
    developer: 'Meta',
    description: 'Open-source large language model, excellent for local deployment and fine-tuning.',
    category: 'models',
    type: 'Foundation Model',
    tags: ['local', 'open-source', 'coding', 'chat'],
    specs: {
      contextWindow: 4096,
      vision: false,
      reasoning: false,
      coding: true,
      functionCalling: false,
      agentSupport: true,
      openSource: true,
      local: true,
      cloud: true,
      vramRequired: '40GB GPU',
      price: 'Free (open-source)',
    },
    installCommand: 'ollama pull llama2:70b',
    documentation: 'https://llama.meta.com',
    github: 'https://github.com/facebookresearch/llama',
    pros: ['Open-source and free', 'Can run locally', 'Fine-tunable', 'Community support'],
    cons: ['Requires 40GB+ VRAM', 'Slower than closed models', 'Limited reasoning'],
    bestFor: ['Local deployment', 'Fine-tuning', 'Offline use', 'Cost-conscious projects'],
    rating: 4.3,
    downloads: 120000,
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    developer: 'Anthropic',
    description: 'AI-powered code editor with real-time suggestions and autonomous coding capabilities.',
    category: 'agents',
    type: 'AI Agent',
    tags: ['coding', 'agent', 'development', 'autonomous'],
    specs: {
      agentSupport: true,
      openSource: false,
      cloud: true,
    },
    installCommand: 'npm install -g claude-code',
    documentation: 'https://claude.ai/code',
    github: 'https://github.com/anthropics/claude-code',
    pros: ['Autonomous code writing', 'Real-time editing', 'Test generation', 'PR integration'],
    cons: ['Cloud-based', 'Subscription required'],
    bestFor: ['Full-stack development', 'Rapid prototyping', 'Code generation'],
    rating: 4.8,
    downloads: 35000,
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    developer: 'Anthropic',
    description: 'Framework for building multi-agent AI systems with native memory, scheduling, and persistence.',
    category: 'agents',
    type: 'AI Agent Framework',
    tags: ['agent', 'framework', 'multi-agent', 'automation'],
    specs: {
      agentSupport: true,
      openSource: true,
      local: true,
    },
    installCommand: 'npm install -g openclaw',
    documentation: 'https://docs.openclaw.ai',
    github: 'https://github.com/openclaw/openclaw',
    pros: ['Multi-agent coordination', 'Native memory system', 'Scheduling support', 'Open-source'],
    cons: ['Steeper learning curve', 'Newer ecosystem'],
    bestFor: ['Agent automation', 'Complex workflows', 'Persistent systems'],
    rating: 4.6,
    downloads: 15000,
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    developer: 'DeepSeek',
    description: 'Cost-effective reasoning model with excellent value for money.',
    category: 'models',
    type: 'Foundation Model',
    tags: ['reasoning', 'cheap', 'fast', 'open-source'],
    specs: {
      contextWindow: 128000,
      reasoning: true,
      coding: true,
      openSource: true,
      local: true,
      price: '$0.14-$0.55 per 1M tokens',
    },
    installCommand: 'ollama pull deepseek-r1:70b',
    documentation: 'https://github.com/deepseek-ai/DeepSeek-R1',
    github: 'https://github.com/deepseek-ai/DeepSeek-R1',
    pros: ['Exceptional value', 'Open-source', 'Good reasoning', 'Fast inference'],
    cons: ['Newer, less battle-tested', 'Emerging ecosystem'],
    bestFor: ['Budget-conscious projects', 'Local reasoning', 'Research'],
    rating: 4.5,
    downloads: 45000,
  },
];

export const categories = [
  {
    id: 'models',
    name: 'AI Models',
    description: 'Foundation models, language models, and specialized models',
    icon: 'brain',
  },
  {
    id: 'agents',
    name: 'AI Agents',
    description: 'Autonomous agents and agent frameworks',
    icon: 'cpu',
  },
  {
    id: 'mcp',
    name: 'MCP Servers',
    description: 'Model Context Protocol servers',
    icon: 'server',
  },
  {
    id: 'skills',
    name: 'Skills',
    description: 'Reusable tools and plugins',
    icon: 'zap',
  },
];
