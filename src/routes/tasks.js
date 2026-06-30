const express = require('express');
const router = express.Router();
const { db, generateId } = require('../data/db');
const { authMiddleware } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Gerenciamento de tarefas
 */

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Listar todas as tarefas do usuário
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [todo, in_progress, done]
 *         description: Filtrar por status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Filtrar por prioridade
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Itens por página
 *     responses:
 *       200:
 *         description: Lista de tarefas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Task'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Não autenticado
 */
router.get('/', authMiddleware, (req, res) => {
  const { status, priority, page = 1, limit = 10 } = req.query;

  let tasks = db.tasks.filter(t => t.userId === req.user.id);

  if (status) tasks = tasks.filter(t => t.status === status);
  if (priority) tasks = tasks.filter(t => t.priority === priority);

  const total = tasks.length;
  const start = (page - 1) * limit;
  const paginated = tasks.slice(start, start + parseInt(limit));

  res.json({
    success: true,
    data: paginated,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  });
});

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Buscar tarefa por ID
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da tarefa
 *         example: t1
 *     responses:
 *       200:
 *         description: Tarefa encontrada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Tarefa não encontrada
 */
router.get('/:id', authMiddleware, (req, res) => {
  const task = db.tasks.find(t => t.id === req.params.id && t.userId === req.user.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Tarefa não encontrada',
      code: 'TASK_NOT_FOUND'
    });
  }

  res.json({ success: true, data: task });
});

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Criar nova tarefa
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Aprender Playwright
 *               description:
 *                 type: string
 *                 example: Estudar automação E2E
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *                 default: medium
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-12-31"
 *     responses:
 *       201:
 *         description: Tarefa criada
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autenticado
 */
router.post('/', authMiddleware, (req, res) => {
  const { title, description, priority = 'medium', dueDate } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'O título da tarefa é obrigatório',
      code: 'MISSING_TITLE'
    });
  }

  const validPriorities = ['low', 'medium', 'high'];
  if (!validPriorities.includes(priority)) {
    return res.status(400).json({
      success: false,
      error: `Prioridade inválida. Valores aceitos: ${validPriorities.join(', ')}`,
      code: 'INVALID_PRIORITY'
    });
  }

  const newTask = {
    id: generateId(),
    title: title.trim(),
    description: description || '',
    status: 'todo',
    priority,
    userId: req.user.id,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.tasks.push(newTask);

  res.status(201).json({
    success: true,
    message: 'Tarefa criada com sucesso',
    data: newTask
  });
});

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Atualizar tarefa
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: t1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [todo, in_progress, done]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               dueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Tarefa atualizada
 *       400:
 *         description: Dados inválidos
 *       404:
 *         description: Tarefa não encontrada
 */
router.put('/:id', authMiddleware, (req, res) => {
  const taskIndex = db.tasks.findIndex(t => t.id === req.params.id && t.userId === req.user.id);

  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Tarefa não encontrada',
      code: 'TASK_NOT_FOUND'
    });
  }

  const { title, description, status, priority, dueDate } = req.body;
  const validStatuses = ['todo', 'in_progress', 'done'];
  const validPriorities = ['low', 'medium', 'high'];

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Status inválido. Valores aceitos: ${validStatuses.join(', ')}`,
      code: 'INVALID_STATUS'
    });
  }

  if (priority && !validPriorities.includes(priority)) {
    return res.status(400).json({
      success: false,
      error: `Prioridade inválida. Valores aceitos: ${validPriorities.join(', ')}`,
      code: 'INVALID_PRIORITY'
    });
  }

  const task = db.tasks[taskIndex];
  db.tasks[taskIndex] = {
    ...task,
    title: title !== undefined ? title.trim() : task.title,
    description: description !== undefined ? description : task.description,
    status: status || task.status,
    priority: priority || task.priority,
    dueDate: dueDate !== undefined ? dueDate : task.dueDate,
    updatedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    message: 'Tarefa atualizada com sucesso',
    data: db.tasks[taskIndex]
  });
});

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Deletar tarefa
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: t1
 *     responses:
 *       200:
 *         description: Tarefa deletada
 *       404:
 *         description: Tarefa não encontrada
 */
router.delete('/:id', authMiddleware, (req, res) => {
  const taskIndex = db.tasks.findIndex(t => t.id === req.params.id && t.userId === req.user.id);

  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Tarefa não encontrada',
      code: 'TASK_NOT_FOUND'
    });
  }

  db.tasks.splice(taskIndex, 1);

  res.json({
    success: true,
    message: 'Tarefa deletada com sucesso'
  });
});

module.exports = router;
