// Importando bibliotecas
const express = require("express");
const mongoose = require("mongoose");

// Configurando conexão com o MongoDB
mongoose.connect("mongodb://localhost:27017/orders");

const OrderSchema = new mongoose.Schema({
  orderId: String,
  value: Number,
  creationDate: Date,
  items: [{
    productId: Number,
    quantity: Number,
    price: Number
  }]
});

const Order = mongoose.model("Order", OrderSchema);
const app = express();
app.use(express.json());

// --- CREATE --- Implementando método POST
app.post("/order", async (req, res) => {
  try {
    const body = req.body;

    // Mapping
    const order = {
      orderId: body.numeroPedido.replace("-01", ""),
      value: body.valorTotal,
      creationDate: new Date(body.dataCriacao),
      items: body.items.map(i => ({
        productId: Number(i.idItem),
        quantity: i.quantidadeItem,
        price: i.valorItem
      }))
    };

    const saved = await Order.create(order);
    res.status(201).json(saved);
  } catch (e) {
    res.status(400).json({ error: "Erro ao criar pedido" });
  }
});

// --- GET ONE --- Implementando método para obter pedido
app.get("/order/:id", async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.id });
  if (!order) return res.status(404).json({ error: "Pedido não encontrado" });
  res.json(order);
});

// --- GET ALL --- Implementando endpoint para retornar todos os items
app.get("/order/list", async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

// --- UPDATE --- Endpoint de atualização
app.put("/order/:id", async (req, res) => {
  const updated = await Order.findOneAndUpdate(
    { orderId: req.params.id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: "Pedido não encontrado" });
  res.json(updated);
});

// --- DELETE --- Método para exclusão de item
app.delete("/order/:id", async (req, res) => {
  const deleted = await Order.findOneAndDelete({ orderId: req.params.id });
  if (!deleted) return res.status(404).json({ error: "Pedido não encontrado" });
  res.json({ message: "Pedido deletado" });
});

app.listen(3000, () => console.log("API rodando na porta 3000"));

