'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Tenants
    await queryInterface.createTable('tenants', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      name: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      address: { type: Sequelize.TEXT },
      phone: { type: Sequelize.STRING(50) },
      email: { type: Sequelize.STRING(255) },
      settings: { type: Sequelize.JSONB, defaultValue: {} },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 2. Users
    await queryInterface.createTable('users', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      email: { type: Sequelize.STRING(255), allowNull: false },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      first_name: { type: Sequelize.STRING(100), allowNull: false },
      last_name: { type: Sequelize.STRING(100), allowNull: false },
      role: { type: Sequelize.ENUM('admin', 'manager', 'sales_rep', 'warehouse_staff'), allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      last_login_at: { type: Sequelize.DATE },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('users', ['tenant_id', 'email'], { unique: true });

    // 3. Audit Logs
    await queryInterface.createTable('audit_logs', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      user_id: { type: Sequelize.UUID, references: { model: 'users', key: 'id' } },
      action: { type: Sequelize.STRING(50), allowNull: false },
      entity_type: { type: Sequelize.STRING(50), allowNull: false },
      entity_id: { type: Sequelize.UUID },
      changes: { type: Sequelize.JSONB },
      ip_address: { type: Sequelize.STRING(45) },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('audit_logs', ['tenant_id', 'entity_type', 'entity_id']);
    await queryInterface.addIndex('audit_logs', ['tenant_id', 'created_at']);

    // 4. Categories
    await queryInterface.createTable('categories', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      name: { type: Sequelize.STRING(255), allowNull: false },
      description: { type: Sequelize.TEXT },
      parent_id: { type: Sequelize.UUID, references: { model: 'categories', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 5. Products
    await queryInterface.createTable('products', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      sku: { type: Sequelize.STRING(100), allowNull: false },
      name: { type: Sequelize.STRING(255), allowNull: false },
      generic_name: { type: Sequelize.STRING(255) },
      manufacturer: { type: Sequelize.STRING(255) },
      category_id: { type: Sequelize.UUID, references: { model: 'categories', key: 'id' } },
      description: { type: Sequelize.TEXT },
      unit_of_measure: { type: Sequelize.STRING(50), allowNull: false, defaultValue: 'unit' },
      purchase_price: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      selling_price: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      tax_rate: { type: Sequelize.DECIMAL(5, 2), defaultValue: 0 },
      reorder_level: { type: Sequelize.INTEGER, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('products', ['tenant_id', 'sku'], { unique: true });

    // 6. Product Batches
    await queryInterface.createTable('product_batches', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      product_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
      batch_number: { type: Sequelize.STRING(100), allowNull: false },
      lot_number: { type: Sequelize.STRING(100) },
      manufacturing_date: { type: Sequelize.DATEONLY },
      expiry_date: { type: Sequelize.DATEONLY, allowNull: false },
      quantity_received: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      quantity_available: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      purchase_price_at_receipt: { type: Sequelize.DECIMAL(12, 2) },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('product_batches', ['tenant_id', 'product_id', 'batch_number'], { unique: true });
    await queryInterface.addIndex('product_batches', ['tenant_id', 'expiry_date']);

    // 7. Customers
    await queryInterface.createTable('customers', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      name: { type: Sequelize.STRING(255), allowNull: false },
      type: { type: Sequelize.ENUM('pharmacy', 'hospital', 'clinic', 'retailer', 'wholesaler', 'other'), allowNull: false },
      contact_person: { type: Sequelize.STRING(255) },
      email: { type: Sequelize.STRING(255) },
      phone: { type: Sequelize.STRING(50) },
      address: { type: Sequelize.TEXT },
      city: { type: Sequelize.STRING(100) },
      state: { type: Sequelize.STRING(100) },
      postal_code: { type: Sequelize.STRING(20) },
      tax_id: { type: Sequelize.STRING(100) },
      credit_limit: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      outstanding_balance: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      payment_terms_days: { type: Sequelize.INTEGER, defaultValue: 30 },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      notes: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 8. Suppliers
    await queryInterface.createTable('suppliers', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      name: { type: Sequelize.STRING(255), allowNull: false },
      contact_person: { type: Sequelize.STRING(255) },
      email: { type: Sequelize.STRING(255) },
      phone: { type: Sequelize.STRING(50) },
      address: { type: Sequelize.TEXT },
      city: { type: Sequelize.STRING(100) },
      state: { type: Sequelize.STRING(100) },
      postal_code: { type: Sequelize.STRING(20) },
      tax_id: { type: Sequelize.STRING(100) },
      payment_terms_days: { type: Sequelize.INTEGER, defaultValue: 30 },
      lead_time_days: { type: Sequelize.INTEGER, defaultValue: 7 },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      notes: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 9. Warehouses
    await queryInterface.createTable('warehouses', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      name: { type: Sequelize.STRING(255), allowNull: false },
      code: { type: Sequelize.STRING(50), allowNull: false },
      address: { type: Sequelize.TEXT },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('warehouses', ['tenant_id', 'code'], { unique: true });

    // 10. Warehouse Locations
    await queryInterface.createTable('warehouse_locations', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      warehouse_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'warehouses', key: 'id' } },
      aisle: { type: Sequelize.STRING(20) },
      rack: { type: Sequelize.STRING(20) },
      shelf: { type: Sequelize.STRING(20) },
      bin: { type: Sequelize.STRING(20) },
      label: { type: Sequelize.STRING(100), allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 11. Inventory Stock
    await queryInterface.createTable('inventory_stock', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      product_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
      product_batch_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'product_batches', key: 'id' } },
      warehouse_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'warehouses', key: 'id' } },
      location_id: { type: Sequelize.UUID, references: { model: 'warehouse_locations', key: 'id' } },
      quantity_on_hand: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      quantity_reserved: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('inventory_stock', ['tenant_id', 'product_batch_id', 'warehouse_id', 'location_id'], {
      unique: true,
      name: 'inventory_stock_unique_combo',
    });

    // 12. Stock Movements
    await queryInterface.createTable('stock_movements', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      product_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
      product_batch_id: { type: Sequelize.UUID, references: { model: 'product_batches', key: 'id' } },
      warehouse_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'warehouses', key: 'id' } },
      location_id: { type: Sequelize.UUID, references: { model: 'warehouse_locations', key: 'id' } },
      movement_type: {
        type: Sequelize.ENUM(
          'purchase_receipt', 'sales_dispatch', 'adjustment_in', 'adjustment_out',
          'transfer_in', 'transfer_out', 'return_in', 'return_out'
        ),
        allowNull: false,
      },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      reference_type: { type: Sequelize.STRING(50) },
      reference_id: { type: Sequelize.UUID },
      notes: { type: Sequelize.TEXT },
      performed_by: { type: Sequelize.UUID, references: { model: 'users', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 13. Sales Orders
    await queryInterface.createTable('sales_orders', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      order_number: { type: Sequelize.STRING(50), allowNull: false },
      customer_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'customers', key: 'id' } },
      status: {
        type: Sequelize.ENUM('draft', 'pending_approval', 'approved', 'processing', 'dispatched', 'delivered', 'cancelled'),
        defaultValue: 'draft',
      },
      order_date: { type: Sequelize.DATEONLY, allowNull: false, defaultValue: Sequelize.literal('CURRENT_DATE') },
      expected_delivery_date: { type: Sequelize.DATEONLY },
      subtotal: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      discount_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      notes: { type: Sequelize.TEXT },
      approved_by: { type: Sequelize.UUID, references: { model: 'users', key: 'id' } },
      approved_at: { type: Sequelize.DATE },
      created_by: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
      warehouse_id: { type: Sequelize.UUID, references: { model: 'warehouses', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('sales_orders', ['tenant_id', 'order_number'], { unique: true });

    // 14. Sales Order Items
    await queryInterface.createTable('sales_order_items', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      sales_order_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'sales_orders', key: 'id' }, onDelete: 'CASCADE' },
      product_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
      product_batch_id: { type: Sequelize.UUID, references: { model: 'product_batches', key: 'id' } },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      unit_price: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      discount_percent: { type: Sequelize.DECIMAL(5, 2), defaultValue: 0 },
      tax_rate: { type: Sequelize.DECIMAL(5, 2), defaultValue: 0 },
      line_total: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 15. Purchase Orders
    await queryInterface.createTable('purchase_orders', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      order_number: { type: Sequelize.STRING(50), allowNull: false },
      supplier_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'suppliers', key: 'id' } },
      status: {
        type: Sequelize.ENUM('draft', 'pending_approval', 'approved', 'ordered', 'partially_received', 'received', 'cancelled'),
        defaultValue: 'draft',
      },
      order_date: { type: Sequelize.DATEONLY, allowNull: false, defaultValue: Sequelize.literal('CURRENT_DATE') },
      expected_delivery_date: { type: Sequelize.DATEONLY },
      subtotal: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      notes: { type: Sequelize.TEXT },
      approved_by: { type: Sequelize.UUID, references: { model: 'users', key: 'id' } },
      approved_at: { type: Sequelize.DATE },
      created_by: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
      receiving_warehouse_id: { type: Sequelize.UUID, references: { model: 'warehouses', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('purchase_orders', ['tenant_id', 'order_number'], { unique: true });

    // 16. Purchase Order Items
    await queryInterface.createTable('purchase_order_items', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      purchase_order_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'purchase_orders', key: 'id' }, onDelete: 'CASCADE' },
      product_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
      quantity_ordered: { type: Sequelize.INTEGER, allowNull: false },
      quantity_received: { type: Sequelize.INTEGER, defaultValue: 0 },
      unit_price: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      tax_rate: { type: Sequelize.DECIMAL(5, 2), defaultValue: 0 },
      line_total: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 17. Invoices
    await queryInterface.createTable('invoices', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      invoice_number: { type: Sequelize.STRING(50), allowNull: false },
      sales_order_id: { type: Sequelize.UUID, references: { model: 'sales_orders', key: 'id' } },
      customer_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'customers', key: 'id' } },
      status: {
        type: Sequelize.ENUM('draft', 'sent', 'partially_paid', 'paid', 'overdue', 'cancelled'),
        defaultValue: 'draft',
      },
      issue_date: { type: Sequelize.DATEONLY, allowNull: false, defaultValue: Sequelize.literal('CURRENT_DATE') },
      due_date: { type: Sequelize.DATEONLY, allowNull: false },
      subtotal: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      discount_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      amount_paid: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      notes: { type: Sequelize.TEXT },
      created_by: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('invoices', ['tenant_id', 'invoice_number'], { unique: true });

    // 18. Invoice Items
    await queryInterface.createTable('invoice_items', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      invoice_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'invoices', key: 'id' }, onDelete: 'CASCADE' },
      product_id: { type: Sequelize.UUID, references: { model: 'products', key: 'id' } },
      description: { type: Sequelize.STRING(255), allowNull: false },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      unit_price: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      discount_percent: { type: Sequelize.DECIMAL(5, 2), defaultValue: 0 },
      tax_rate: { type: Sequelize.DECIMAL(5, 2), defaultValue: 0 },
      line_total: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });

    // 19. Payments
    await queryInterface.createTable('payments', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      payment_number: { type: Sequelize.STRING(50), allowNull: false },
      invoice_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'invoices', key: 'id' } },
      customer_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'customers', key: 'id' } },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      payment_method: { type: Sequelize.ENUM('cash', 'bank_transfer', 'cheque', 'upi', 'other'), allowNull: false },
      payment_date: { type: Sequelize.DATEONLY, allowNull: false, defaultValue: Sequelize.literal('CURRENT_DATE') },
      reference_number: { type: Sequelize.STRING(100) },
      notes: { type: Sequelize.TEXT },
      recorded_by: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('payments', ['tenant_id', 'payment_number'], { unique: true });

    // 20. Credit Notes
    await queryInterface.createTable('credit_notes', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      tenant_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'tenants', key: 'id' } },
      credit_note_number: { type: Sequelize.STRING(50), allowNull: false },
      invoice_id: { type: Sequelize.UUID, references: { model: 'invoices', key: 'id' } },
      customer_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'customers', key: 'id' } },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      reason: { type: Sequelize.TEXT, allowNull: false },
      status: { type: Sequelize.ENUM('draft', 'issued', 'applied', 'cancelled'), defaultValue: 'draft' },
      issued_date: { type: Sequelize.DATEONLY, defaultValue: Sequelize.literal('CURRENT_DATE') },
      created_by: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
  },

  async down(queryInterface) {
    const tables = [
      'credit_notes', 'payments', 'invoice_items', 'invoices',
      'purchase_order_items', 'purchase_orders',
      'sales_order_items', 'sales_orders',
      'stock_movements', 'inventory_stock',
      'warehouse_locations', 'warehouses',
      'suppliers', 'customers',
      'product_batches', 'products', 'categories',
      'audit_logs', 'users', 'tenants',
    ];
    for (const table of tables) {
      await queryInterface.dropTable(table, { cascade: true });
    }
  },
};
