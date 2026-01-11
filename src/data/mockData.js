export const services = [
  { id: 'api-payment-gateway', name: 'Payment Gateway API', status: 'healthy', version: 'v2.4.1', owner: 'Alice Chen', slack: '#payments' },
  { id: 'auth-service-v2', name: 'Auth Service v2', status: 'healthy', version: 'v1.8.3', owner: 'Bob Martinez', slack: '#auth' },
  { id: 'notification-service', name: 'Notification Service', status: 'degraded', version: 'v3.1.0', owner: 'Carol White', slack: '#notifications' },
  { id: 'analytics-engine', name: 'Analytics Engine', status: 'healthy', version: 'v5.2.1', owner: 'David Kim', slack: '#analytics' },
  { id: 'user-profile-api', name: 'User Profile API', status: 'down', version: 'v1.0.5', owner: 'Eve Johnson', slack: '#profiles' },
  { id: 'search-service', name: 'Search Service', status: 'healthy', version: 'v4.3.2', owner: 'Frank Lee', slack: '#search' },
]

export const pipelines = [
  { id: 1, service: 'api-payment-gateway', status: 'success', branch: 'main', commit: 'a3f2b1c', time: '2 dk önce' },
  { id: 2, service: 'auth-service-v2', status: 'success', branch: 'feature/oauth', commit: 'd4e5f6g', time: '15 dk önce' },
  { id: 3, service: 'notification-service', status: 'failed', branch: 'main', commit: 'h7i8j9k', time: '1 saat önce' },
  { id: 4, service: 'analytics-engine', status: 'success', branch: 'main', commit: 'l1m2n3o', time: '3 saat önce' },
  { id: 5, service: 'user-profile-api', status: 'running', branch: 'hotfix/critical', commit: 'p4q5r6s', time: 'şimdi' },
]

export const templates = [
  { id: 'go-postgres', name: 'Go + Postgres', description: 'RESTful API with Go and PostgreSQL', icon: '⚡', tags: ['Go', 'Postgres', 'REST'] },
  { id: 'python-ai', name: 'Python AI Worker', description: 'Async worker for ML/AI tasks', icon: '🤖', tags: ['Python', 'FastAPI', 'Redis'] },
  { id: 'node-microservice', name: 'Node.js Microservice', description: 'Express.js microservice template', icon: '🚀', tags: ['Node.js', 'Express', 'MongoDB'] },
  { id: 'rust-grpc', name: 'Rust gRPC Service', description: 'High-performance gRPC service', icon: '🦀', tags: ['Rust', 'gRPC', 'Tonic'] },
  { id: 'java-spring', name: 'Java Spring Boot', description: 'Enterprise Spring Boot application', icon: '☕', tags: ['Java', 'Spring', 'Postgres'] },
  { id: 'react-frontend', name: 'React Frontend', description: 'Modern React app with Vite', icon: '⚛️', tags: ['React', 'TypeScript', 'Vite'] },
]

export const costData = [
  { month: 'Jan', cost: 12500 },
  { month: 'Feb', cost: 13800 },
  { month: 'Mar', cost: 15200 },
  { month: 'Apr', cost: 14800 },
  { month: 'May', cost: 16500 },
  { month: 'Jun', cost: 17200 },
]

export const techRadar = [
  { name: 'Go', quadrant: 'adopt', ring: 'adopt' },
  { name: 'React', quadrant: 'adopt', ring: 'adopt' },
  { name: 'TypeScript', quadrant: 'adopt', ring: 'adopt' },
  { name: 'Kubernetes', quadrant: 'adopt', ring: 'adopt' },
  { name: 'Rust', quadrant: 'trial', ring: 'trial' },
  { name: 'GraphQL', quadrant: 'trial', ring: 'trial' },
  { name: 'Java', quadrant: 'deprecated', ring: 'hold' },
  { name: 'Angular', quadrant: 'deprecated', ring: 'hold' },
]

export const getMetricsByEnv = (env) => {
  const baseRanges = {
    dev: { cpu: [10, 20], memory: [15, 25] },
    staging: { cpu: [30, 40], memory: [35, 45] },
    prod: { cpu: [60, 80], memory: [65, 80] },
  }

  const range = baseRanges[env] || baseRanges.prod
  const times = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']

  return {
    cpu: times.map((time) => ({
      time,
      value: Math.floor(Math.random() * (range.cpu[1] - range.cpu[0]) + range.cpu[0]),
    })),
    memory: times.map((time) => ({
      time,
      value: Math.floor(Math.random() * (range.memory[1] - range.memory[0]) + range.memory[0]),
    })),
  }
}

export const metrics = getMetricsByEnv('prod')

export const generateLogs = (env, count = 20) => {
  const logTypes = ['INFO', 'WARN', 'ERROR', 'DEBUG']
  const actions = [
    'Processing payment request',
    'Initializing database connection',
    'Cache miss detected',
    'Request completed successfully',
    'Health check passed',
    'Deployment started',
    'Service restarting',
    'Memory threshold exceeded',
    'Database query executed',
    'API endpoint called',
  ]

  const logs = []
  const now = new Date()

  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now - (count - i) * 1000)
    const type = logTypes[Math.floor(Math.random() * logTypes.length)]
    const action = actions[Math.floor(Math.random() * actions.length)]
    const timeStr = timestamp.toISOString().replace('T', ' ').substring(0, 19)

    logs.push({
      id: i,
      timestamp: timeStr,
      type,
      message: action,
      env,
    })
  }

  return logs
}



{
  id: 'idp-portal' 
  name: 'IDP Portal'
  description: 'Geliştirdiğim modern İç Geliştirici Portalı.'
  owner: 'ellifdemir' 
  status: 'healthy'
  language: 'JavaScript'
  url: 'https://github.com/ellifdemir/IDP'
  argocdUrl: 'https://argocd.local/applications/idp-portal'
  type: 'service'
}