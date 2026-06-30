const express = require('express');
const router = express.Router();
const { db } = require('../data/db');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Gerenciamento de usuários
 */

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Obter perfil do usuário logado
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil do usuário
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Não autenticado
 */
router.get('/me', authMiddleware, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  const { password, ...userWithoutPassword } = user;

  res.json({
    success: true,
    data: userWithoutPassword
  });
});

/**
 * @swagger
 * /users/me:
 *   put:
 *     summary: Atualizar perfil do usuário logado
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ana Silva Santos
 *               email:
 *                 type: string
 *                 example: ana.nova@email.com
 *     responses:
 *       200:
 *         description: Perfil atualizado
 *       400:
 *         description: Email já em uso
 */
router.put('/me', authMiddleware, (req, res) => {
  const { name, email } = req.body;
  const userIndex = db.users.findIndex(u => u.id === req.user.id);

  if (email) {
    const emailExists = db.users.find(u => u.email === email && u.id !== req.user.id);
    if (emailExists) {
      return res.status(400).json({
        success: false,
        error: 'Email já em uso por outro usuário',
        code: 'EMAIL_IN_USE'
      });
    }
  }

  if (name) db.users[userIndex].name = name;
  if (email) db.users[userIndex].email = email;

  const { password, ...updated } = db.users[userIndex];

  res.json({
    success: true,
    message: 'Perfil atualizado com sucesso',
    data: updated
  });
});

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Listar todos os usuários (somente admin)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuários
 *       403:
 *         description: Acesso negado
 */
router.get('/', authMiddleware, adminMiddleware, (req, res) => {
  const users = db.users.map(({ password, ...u }) => u);

  res.json({
    success: true,
    total: users.length,
    data: users
  });
});

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Deletar usuário (somente admin)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "2"
 *     responses:
 *       200:
 *         description: Usuário deletado
 *       400:
 *         description: Não é possível deletar a si mesmo
 *       404:
 *         description: Usuário não encontrado
 */
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({
      success: false,
      error: 'Você não pode deletar sua própria conta',
      code: 'CANNOT_DELETE_SELF'
    });
  }

  const userIndex = db.users.findIndex(u => u.id === req.params.id);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Usuário não encontrado',
      code: 'USER_NOT_FOUND'
    });
  }

  db.users.splice(userIndex, 1);

  res.json({
    success: true,
    message: 'Usuário deletado com sucesso'
  });
});

module.exports = router;
