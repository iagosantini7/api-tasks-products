const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const productRoutes = require('./routes/products');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globais
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Configuração do Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '🚀 API de Prática para Testes',
      version: '1.0.0',
      description: `
## Bem-vindo à API de Prática para Automação de Testes!

Esta API foi criada para você praticar automação de testes de API. Ela simula um sistema com:

- **Autenticação** via Bearer Token
- **Tarefas** (CRUD completo com filtros e paginação)
- **Produtos** (CRUD com controle de permissão por role)
- **Usuários** (perfil e gestão)

### Como começar:
1. Use \`POST /auth/login\` com \`ana@email.com\` / \`123456\` (admin)
2. Copie o \`token\` retornado
3. Clique em **Authorize** (🔒) e cole o token
4. Explore os endpoints!

### Usuários pré-cadastrados:
| Email | Senha | Role |
|-------|-------|------|
| ana@email.com | 123456 | admin |
| bruno@email.com | 123456 | user |

### Cenários de teste sugeridos:
- ✅ Login com credenciais válidas e inválidas
- ✅ CRUD de tarefas com autenticação
- ✅ Paginação e filtros
- ✅ Validações de campos obrigatórios
- ✅ Controle de acesso por role (admin vs user)
- ✅ Registro de novo usuário
      `,
      contact: {
        name: 'API de Prática'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Servidor local'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'Token',
          description: 'Faça login em /auth/login para obter o token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '1' },
            name: { type: 'string', example: 'Ana Silva' },
            email: { type: 'string', example: 'ana@email.com' },
            role: { type: 'string', enum: ['admin', 'user'], example: 'admin' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Task: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 't1' },
            title: { type: 'string', example: 'Estudar automação de testes' },
            description: { type: 'string' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
            priority: { type: 'string', enum: ['low', 'medium', 'high'] },
            userId: { type: 'string' },
            dueDate: { type: 'string', format: 'date', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'p1' },
            name: { type: 'string', example: 'Teclado Mecânico' },
            description: { type: 'string' },
            price: { type: 'number', example: 299.90 },
            stock: { type: 'integer', example: 50 },
            category: { type: 'string', example: 'perifericos' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            total: { type: 'integer' },
            page: { type: 'integer' },
            limit: { type: 'integer' },
            totalPages: { type: 'integer' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' },
            code: { type: 'string' }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: `
    .swagger-ui .topbar { background-color: #1a1a2e; }
    .swagger-ui .topbar-wrapper img { display: none; }
    .swagger-ui .topbar-wrapper::before {
      content: '🚀 API de Prática para Testes';
      color: white;
      font-size: 18px;
      font-weight: bold;
    }
  `,
  swaggerOptions: {
    persistAuthorization: true
  }
}));

// Exportar spec JSON
app.get('/docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.json(swaggerSpec);
});

// Rotas
app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);
app.use('/products', productRoutes);
app.use('/users', userRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Rota '${req.method} ${req.path}' não encontrada`,
    code: 'ROUTE_NOT_FOUND'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
    code: 'INTERNAL_ERROR'
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 API rodando em http://localhost:${PORT}`);
  console.log(`📚 Swagger UI em http://localhost:${PORT}/docs`);
  console.log(`📄 Spec JSON em http://localhost:${PORT}/docs.json\n`);
  console.log('Usuários de teste:');
  console.log('  admin: ana@email.com / 123456');
  console.log('  user:  bruno@email.com / 123456\n');
});

module.exports = app;
