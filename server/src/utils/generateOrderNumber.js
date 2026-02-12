const dayjs = require('dayjs');

async function generateOrderNumber(model, tenantId, prefix, transaction = null) {
  const yearMonth = dayjs().format('YYYYMM');
  const likePattern = `${prefix}-${yearMonth}-%`;

  const options = {
    where: {
      tenant_id: tenantId,
      order_number: { [require('sequelize').Op.like]: likePattern },
    },
    order: [['order_number', 'DESC']],
    limit: 1,
  };
  if (transaction) options.transaction = transaction;

  const last = await model.findOne(options);

  let nextSeq = 1;
  if (last) {
    const parts = last.order_number.split('-');
    nextSeq = parseInt(parts[2], 10) + 1;
  }

  return `${prefix}-${yearMonth}-${String(nextSeq).padStart(4, '0')}`;
}

module.exports = { generateOrderNumber };
