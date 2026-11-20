import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(180) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(30) NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'agent', 'viewer')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS properties (
      id VARCHAR(80) PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      price NUMERIC(14, 2) NOT NULL DEFAULT 0,
      location TEXT NOT NULL DEFAULT '',
      bedrooms INTEGER NOT NULL DEFAULT 1,
      bathrooms NUMERIC(3, 1) NOT NULL DEFAULT 1,
      area_sq_mt NUMERIC(10, 2) NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status VARCHAR(30) NOT NULL DEFAULT 'available',
      type VARCHAR(40) NOT NULL DEFAULT 'apartment',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      property_id VARCHAR(80) NULL REFERENCES properties(id) ON DELETE SET NULL,
      property_title TEXT NULL,
      customer_name VARCHAR(150) NOT NULL,
      customer_email VARCHAR(180) NOT NULL,
      customer_phone VARCHAR(60) NULL,
      customer_message TEXT NOT NULL DEFAULT '',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key VARCHAR(100) PRIMARY KEY,
      value JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    DROP TABLE IF EXISTS site_settings CASCADE;
    DROP TABLE IF EXISTS inquiries CASCADE;
    DROP TABLE IF EXISTS properties CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
  `);
}

