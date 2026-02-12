const { Payment, Invoice, Customer, sequelize } = require('../models');
const { Op } = require('sequelize');
const dayjs = require('dayjs');
const auditService = require('./auditService');

async function recordPayment({ tenantId, invoiceId, amount, paymentMethod, paymentDate, referenceNumber, notes, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const invoice = await Invoice.findOne({
      where: { id: invoiceId, tenant_id: tenantId },
      transaction,
      lock: true,
    });
    if (!invoice) throw Object.assign(new Error('Invoice not found'), { statusCode: 404, code: 'NOT_FOUND' });
    if (['cancelled', 'paid'].includes(invoice.status)) {
      throw Object.assign(new Error('Cannot record payment on this invoice'), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
    }

    const balanceDue = parseFloat(invoice.total_amount) - parseFloat(invoice.amount_paid);
    if (amount > balanceDue) {
      throw Object.assign(new Error(`Payment amount exceeds balance due (${balanceDue})`), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
    }

    // Generate payment number
    const yearMonth = dayjs().format('YYYYMM');
    const lastPayment = await Payment.findOne({
      where: { tenant_id: tenantId, payment_number: { [Op.like]: `PAY-${yearMonth}-%` } },
      order: [['payment_number', 'DESC']],
      transaction,
    });
    let nextSeq = 1;
    if (lastPayment) {
      const parts = lastPayment.payment_number.split('-');
      nextSeq = parseInt(parts[2], 10) + 1;
    }
    const paymentNumber = `PAY-${yearMonth}-${String(nextSeq).padStart(4, '0')}`;

    const payment = await Payment.create({
      tenant_id: tenantId,
      payment_number: paymentNumber,
      invoice_id: invoiceId,
      customer_id: invoice.customer_id,
      amount,
      payment_method: paymentMethod,
      payment_date: paymentDate || new Date(),
      reference_number: referenceNumber,
      notes,
      recorded_by: userId,
    }, { transaction });

    // Update invoice
    const newAmountPaid = parseFloat(invoice.amount_paid) + amount;
    const newStatus = newAmountPaid >= parseFloat(invoice.total_amount) ? 'paid' : 'partially_paid';
    await invoice.update({ amount_paid: newAmountPaid, status: newStatus }, { transaction });

    // Update customer outstanding balance
    const customer = await Customer.findByPk(invoice.customer_id, { transaction, lock: true });
    if (customer) {
      await customer.update({
        outstanding_balance: Math.max(0, parseFloat(customer.outstanding_balance) - amount),
      }, { transaction });
    }

    await auditService.log({
      tenantId, userId, action: 'CREATE', entityType: 'payment', entityId: payment.id,
      changes: { paymentNumber, amount, invoiceId, invoiceStatus: newStatus }, transaction,
    });

    await transaction.commit();
    return payment;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

module.exports = { recordPayment };
