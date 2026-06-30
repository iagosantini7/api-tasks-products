const express = require('express');
const router = express.Router();
const { db, generateId } = require('../data/db');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Gerenciamento de produtos (requer admin para criar/editar/deletar)
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Listar todos os produtos
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtrar por categoria
 *       - in: query
 *         name: inStock
 *         schema:
 *           type: boolean
 *         description: Filtrar apenas em estoque
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Preço mínimo
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Preço máximo
 *     responses:
 *       200:
 *         description: Lista de produtos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 total:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 */
router.get('/', (req, res) => {
  const { category, inStock, minPrice, maxPrice } = req.query;

  let products = [...db.products];

  if (category) products = products.filter(p => p.category === category);
  if (inStock === 'true') products = products.filter(p => p.stock > 0);
  if (minPrice) products = products.filter(p => p.price >= parseFloat(minPrice));
  if (maxPrice) products = products.filter(p => p.price <= parseFloat(maxPrice));

  res.json({
    success: true,
    total: products.length,
    data: products
  });
});

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Buscar produto por ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: p1
 *     responses:
 *       200:
 *         description: Produto encontrado
 *       404:
 *         description: Produto não encontrado
 */
router.get('/:id', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      error: 'Produto não encontrado',
      code: 'PRODUCT_NOT_FOUND'
    });
  }

  res.json({ success: true, data: product });
});

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Criar produto (somente admin)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - stock
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 example: Headset Gamer
 *               description:
 *                 type: string
 *                 example: Headset com som surround 7.1
 *               price:
 *                 type: number
 *                 example: 349.90
 *               stock:
 *                 type: integer
 *                 example: 30
 *               category:
 *                 type: string
 *                 example: perifericos
 *     responses:
 *       201:
 *         description: Produto criado
 *       400:
 *         description: Dados inválidos
 *       403:
 *         description: Acesso negado (não é admin)
 */
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { name, description, price, stock, category } = req.body;

  if (!name || price === undefined || stock === undefined || !category) {
    return res.status(400).json({
      success: false,
      error: 'Nome, preço, estoque e categoria são obrigatórios',
      code: 'MISSING_FIELDS'
    });
  }

  if (typeof price !== 'number' || price < 0) {
    return res.status(400).json({
      success: false,
      error: 'Preço deve ser um número não negativo',
      code: 'INVALID_PRICE'
    });
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({
      success: false,
      error: 'Estoque deve ser um número inteiro não negativo',
      code: 'INVALID_STOCK'
    });
  }

  const newProduct = {
    id: generateId(),
    name: name.trim(),
    description: description || '',
    price,
    stock,
    category: category.trim(),
    createdAt: new Date().toISOString()
  };

  db.products.push(newProduct);

  res.status(201).json({
    success: true,
    message: 'Produto criado com sucesso',
    data: newProduct
  });
});

/**
 * @swagger
 * /products/{id}:
 *   patch:
 *     summary: Atualizar produto parcialmente (somente admin)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: p1
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Produto atualizado
 *       404:
 *         description: Produto não encontrado
 */
router.patch('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const productIndex = db.products.findIndex(p => p.id === req.params.id);

  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Produto não encontrado',
      code: 'PRODUCT_NOT_FOUND'
    });
  }

  const updates = req.body;
  const product = db.products[productIndex];

  db.products[productIndex] = { ...product, ...updates, id: product.id };

  res.json({
    success: true,
    message: 'Produto atualizado com sucesso',
    data: db.products[productIndex]
  });
});

/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Deletar produto (somente admin)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: p1
 *     responses:
 *       200:
 *         description: Produto deletado
 *       404:
 *         description: Produto não encontrado
 */
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const productIndex = db.products.findIndex(p => p.id === req.params.id);

  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Produto não encontrado',
      code: 'PRODUCT_NOT_FOUND'
    });
  }

  db.products.splice(productIndex, 1);

  res.json({
    success: true,
    message: 'Produto deletado com sucesso'
  });
});

module.exports = router;
