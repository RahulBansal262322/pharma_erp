const { SalesOrder, Invoice, Product, ProductBatch, InventoryStock, Customer, sequelize } = require('../models');
const { Op } = require('sequelize');
const dayjs = require('dayjs');

async function getSummary(tenantId) {
  const startOfMonth = dayjs().startOf('month').toDate();
  const endOfMonth = dayjs().endOf('month').toDate();

  // Revenue this month (from paid invoices)
  const revenueResult = await Invoice.sum('total_amount', {
    where: {
      tenant_id: tenantId,
      status: { [Op.in]: ['paid', 'partially_paid'] },
      issue_date: { [Op.between]: [startOfMonth, endOfMonth] },
    },
  });

  // Pending orders count
  const pendingOrders = await SalesOrder.count({
    where: {
      tenant_id: tenantId,
      status: { [Op.in]: ['draft', 'pending_approval', 'approved', 'processing'] },
    },
  });

  // Low stock count
  const products = await Product.findAll({
    where: { tenant_id: tenantId, is_active: true, reorder_level: { [Op.gt]: 0 } },
    include: [{ model: InventoryStock, attributes: ['quantity_on_hand', 'quantity_reserved'] }],
  });
  const lowStockCount = products.filter((p) => {
    const total = p.InventoryStocks.reduce((s, i) => s + i.quantity_on_hand - i.quantity_reserved, 0);
    return total < p.reorder_level;
  }).length;

  // Expiring soon (30 days)
  const expiryDate = dayjs().add(30, 'day').toDate();
  const expiringSoon = await ProductBatch.count({
    where: {
      tenant_id: tenantId,
      expiry_date: { [Op.lte]: expiryDate },
      is_active: true,
      quantity_available: { [Op.gt]: 0 },
    },
  });

  return {
    revenueThisMonth: revenueResult || 0,
    pendingOrders,
    lowStockCount,
    expiringSoon,
  };
}

async function getRevenueChart(tenantId) {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const start = dayjs().subtract(i, 'month').startOf('month').format('YYYY-MM-DD');
    const end = dayjs().subtract(i, 'month').endOf('month').format('YYYY-MM-DD');
    const label = dayjs().subtract(i, 'month').format('MMM YYYY');

    const revenue = await Invoice.sum('total_amount', {
      where: {
        tenant_id: tenantId,
        status: { [Op.in]: ['paid', 'partially_paid', 'sent'] },
        issue_date: { [Op.between]: [start, end] },
      },
    });

    months.push({ month: label, revenue: revenue || 0 });
  }
  return months;
}

async function getTopProducts(tenantId) {
  const results = await sequelize.query(`
    SELECT p.id, p.name, p.sku, COALESCE(SUM(soi.quantity), 0) as total_sold
    FROM products p
    LEFT JOIN sales_order_items soi ON soi.product_id = p.id
    LEFT JOIN sales_orders so ON so.id = soi.sales_order_id AND so.status = 'delivered'
    WHERE p.tenant_id = :tenantId AND p.is_active = true
    GROUP BY p.id, p.name, p.sku
    ORDER BY total_sold DESC
    LIMIT 10
  `, { replacements: { tenantId }, type: sequelize.QueryTypes.SELECT });
  return results;
}

async function getTopCustomers(tenantId) {
  const results = await sequelize.query(`
    SELECT c.id, c.name, c.type, COALESCE(SUM(i.total_amount), 0) as total_revenue
    FROM customers c
    LEFT JOIN invoices i ON i.customer_id = c.id AND i.status IN ('paid', 'partially_paid', 'sent')
    WHERE c.tenant_id = :tenantId AND c.is_active = true
    GROUP BY c.id, c.name, c.type
    ORDER BY total_revenue DESC
    LIMIT 10
  `, { replacements: { tenantId }, type: sequelize.QueryTypes.SELECT });
  return results;
}

async function getRecentOrders(tenantId) {
  return SalesOrder.findAll({
    where: { tenant_id: tenantId },
    include: [{ model: Customer, attributes: ['id', 'name'] }],
    order: [['created_at', 'DESC']],
    limit: 10,
  });
}

async function getPendingApprovals(tenantId) {
  return SalesOrder.findAll({
    where: { tenant_id: tenantId, status: 'pending_approval' },
    include: [{ model: Customer, attributes: ['id', 'name'] }],
    order: [['created_at', 'ASC']],
    limit: 10,
  });
}

module.exports = { getSummary, getRevenueChart, getTopProducts, getTopCustomers, getRecentOrders, getPendingApprovals };
