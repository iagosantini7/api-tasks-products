const { db } = require('../data/db');

// Simula tokens válidos em memória
const validTokens = new Map();

const generateToken = (userId) => {
  const token = `token_${userId}_${Date.now()}`;
  validTokens.set(token, userId);
  return token;
};

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Token de autenticação não fornecido',
      code: 'UNAUTHORIZED'
    });
  }

  const token = authHeader.split(' ')[1];
  const userId = validTokens.get(token);

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Token inválido ou expirado',
      code: 'INVALID_TOKEN'
    });
  }

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Usuário não encontrado',
      code: 'USER_NOT_FOUND'
    });
  }

  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
};

const adminMiddleware = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Acesso negado. Apenas administradores.',
      code: 'FORBIDDEN'
    });
  }
  next();
};

module.exports = { authMiddleware, adminMiddleware, generateToken, validTokens };
