import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Users table
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('username', 50).notNullable().unique();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.enum('role', ['personal', 'business']).notNullable().defaultTo('personal');
    table.boolean('is_verified').notNullable().defaultTo(false);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('username');
    table.index('email');
  });

  // Accounts table (The Ledger - source of truth for balances)
  await knex.schema.createTable('accounts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('currency', 10).notNullable().defaultTo('USDC');
    table.decimal('balance', 18, 8).notNullable().defaultTo(0);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.unique(['user_id', 'currency']);
    table.index('user_id');
    
    // Ensure balance never goes negative
    table.check('balance >= 0', [], 'balance_non_negative');
  });

  // Transactions table (audit log for all movements)
  await knex.schema.createTable('transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.enum('type', ['transfer', 'deposit', 'withdrawal']).notNullable();
    table.enum('status', ['pending', 'completed', 'failed']).notNullable().defaultTo('pending');
    table.uuid('from_user_id').references('id').inTable('users');
    table.uuid('to_user_id').references('id').inTable('users');
    table.decimal('amount', 18, 8).notNullable();
    table.string('currency', 10).notNullable().defaultTo('USDC');
    table.string('note', 255);
    table.string('tx_hash', 66);  // For blockchain transactions
    table.jsonb('metadata').defaultTo('{}');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('completed_at');
    
    table.index('from_user_id');
    table.index('to_user_id');
    table.index('type');
    table.index('status');
    table.index('created_at');
  });

  // Deposit addresses (for receiving crypto)
  await knex.schema.createTable('deposit_addresses', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('address', 42).notNullable().unique();  // Ethereum address
    table.string('chain', 20).notNullable().defaultTo('ethereum');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('address');
    table.index('user_id');
  });

  // Merchants table (for business users with geo-discovery)
  await knex.schema.createTable('merchants', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE').unique();
    table.string('business_name', 100).notNullable();
    table.string('description', 500);
    table.string('category', 50);
    table.specificType('location', 'geography(Point, 4326)');  // PostGIS point
    table.string('address_line', 255);
    table.string('city', 100);
    table.string('country', 2);  // ISO 3166-1 alpha-2
    table.boolean('is_visible').notNullable().defaultTo(true);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    
    table.index('user_id');
    table.index('category');
    table.index('is_visible');
  });

  // Create spatial index for merchant discovery
  await knex.raw(`
    CREATE INDEX merchants_location_idx 
    ON merchants 
    USING GIST (location);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('merchants');
  await knex.schema.dropTableIfExists('deposit_addresses');
  await knex.schema.dropTableIfExists('transactions');
  await knex.schema.dropTableIfExists('accounts');
  await knex.schema.dropTableIfExists('users');
}
