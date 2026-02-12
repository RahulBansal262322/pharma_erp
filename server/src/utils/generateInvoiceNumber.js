const dayjs = require('dayjs');
const { Op } = require('sequelize');

async function generateInvoiceNumber(model, tenantId, transaction = null) {
  const yearMonth = dayjs().format('YYYYMM');
  const likePattern = `INV-${yearMonth}-%`;

  const options = {
    where: {
      tenant_id: tenantId,
      invoice_number: { [Op.like]: likePattern },
    },
    order: [['invoice_number', 'DESC']],
    limit: 1,
  };
  if (transaction) options.transaction = transaction;

  const last = await model.findOne(options);

  let nextSeq = 1;
  if (last) {
    const parts = last.invoice_number.split('-');
    nextSeq = parseInt(parts[2], 10) + 1;
  }

  return `INV-${yearMonth}-${String(nextSeq).padStart(4, '0')}`;
}

module.exports = { generateInvoiceNumber };
