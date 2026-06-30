# 🚀 API de Prática para Automação de Testes

API REST completa em Node.js com Swagger para praticar automação de testes de API.

## ⚙️ Instalação e execução

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento (com auto-reload)
npm run dev

# Rodar em produção
npm start
```
---

## 👤 Usuários pré-cadastrados

| Email | Senha | Role |
|-------|-------|------|
| ana@email.com | 123456 | **admin** |
| bruno@email.com | 123456 | user |

---

## 📋 Endpoints disponíveis

### 🔐 Auth
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| POST | /auth/login | Login | ❌ |
| POST | /auth/register | Registrar usuário | ❌ |
| POST | /auth/logout | Logout | ✅ |

### ✅ Tasks
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | /tasks | Listar tarefas (com filtros e paginação) | ✅ |
| GET | /tasks/:id | Buscar tarefa por ID | ✅ |
| POST | /tasks | Criar tarefa | ✅ |
| PUT | /tasks/:id | Atualizar tarefa | ✅ |
| DELETE | /tasks/:id | Deletar tarefa | ✅ |

### 📦 Products
| Método | Rota | Descrição | Auth | Role |
|--------|------|-----------|------|------|
| GET | /products | Listar produtos (com filtros) | ❌ | - |
| GET | /products/:id | Buscar produto por ID | ❌ | - |
| POST | /products | Criar produto | ✅ | admin |
| PATCH | /products/:id | Atualizar produto parcialmente | ✅ | admin |
| DELETE | /products/:id | Deletar produto | ✅ | admin |

### 👥 Users
| Método | Rota | Descrição | Auth | Role |
|--------|------|-----------|------|------|
| GET | /users/me | Meu perfil | ✅ | - |
| PUT | /users/me | Atualizar meu perfil | ✅ | - |
| GET | /users | Listar todos os usuários | ✅ | admin |
| DELETE | /users/:id | Deletar usuário | ✅ | admin |

---

## 📊 Estrutura dos objetos

### Task
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "status": "todo | in_progress | done",
  "priority": "low | medium | high",
  "userId": "string",
  "dueDate": "YYYY-MM-DD | null",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

### Product
```json
{
  "id": "uuid",
  "name": "string",
  "description": "string",
  "price": 299.90,
  "stock": 50,
  "category": "string",
  "createdAt": "ISO8601"
}
```

### Erro padrão
```json
{
  "success": false,
  "error": "Mensagem de erro",
  "code": "CODIGO_DO_ERRO"
}
```
