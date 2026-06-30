const { v4: uuidv4 } = require('uuid');

// Banco de dados em memória
const db = {
  users: [
    {
      id: '1',
      name: 'Ana Silva',
      email: 'ana@email.com',
      password: '123456',
      role: 'admin',
      createdAt: '2024-01-01T10:00:00Z'
    },
    {
      id: '2',
      name: 'Bruno Costa',
      email: 'bruno@email.com',
      password: '123456',
      role: 'user',
      createdAt: '2024-01-02T10:00:00Z'
    }
  ],

  tasks: [
    {
      id: 't1',
      title: 'Estudar automação de testes',
      description: 'Aprender Cypress e Playwright',
      status: 'in_progress',
      priority: 'high',
      userId: '1',
      dueDate: '2024-12-31',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z'
    },
    {
      id: 't2',
      title: 'Configurar pipeline CI/CD',
      description: 'Integrar testes ao GitHub Actions',
      status: 'todo',
      priority: 'medium',
      userId: '1',
      dueDate: '2024-11-30',
      createdAt: '2024-01-02T10:00:00Z',
      updatedAt: '2024-01-02T10:00:00Z'
    },
    {
      id: 't3',
      title: 'Escrever documentação',
      description: 'Documentar todos os endpoints da API',
      status: 'done',
      priority: 'low',
      userId: '2',
      dueDate: '2024-10-15',
      createdAt: '2024-01-03T10:00:00Z',
      updatedAt: '2024-01-05T10:00:00Z'
    }
  ],

  products: [
    {
      id: 'p1',
      name: 'Teclado Mecânico',
      description: 'Teclado para programadores',
      price: 299.90,
      stock: 50,
      category: 'perifericos',
      createdAt: '2024-01-01T10:00:00Z'
    },
    {
      id: 'p2',
      name: 'Monitor 4K',
      description: '27 polegadas, 144Hz',
      price: 1899.00,
      stock: 15,
      category: 'monitores',
      createdAt: '2024-01-01T10:00:00Z'
    },
    {
      id: 'p3',
      name: 'Mouse Gamer',
      description: 'Mouse de alta precisão',
      price: 189.90,
      stock: 0,
      category: 'perifericos',
      createdAt: '2024-01-01T10:00:00Z'
    }
  ]
};

const generateId = () => uuidv4();

module.exports = { db, generateId };
