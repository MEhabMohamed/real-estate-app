import 'dotenv/config';
import apm from 'elastic-apm-node';
import { env } from './lib/config/env';

<<<<<<< Updated upstream
apm.start({
  serviceName: process.env.ELASTIC_APM_SERVICE_NAME,
  apiKey: process.env.ELASTIC_APM_API_KEY,
  serverUrl: process.env.ELASTIC_APM_SERVER_URL,
  environment: process.env.ELASTIC_APM_ENVIRONMENT,
});

import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import { Pool, type PoolClient, type PoolConfig } from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Initialize nodemailer transporter using Gmail service
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  },
});

transporter.verify()
  .then(() => console.log('Gmail SMTP connection verified successfully'))
  .catch((err) => console.error('Gmail SMTP connection verification failed:', err));

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
let portfolioName: String = "Admin";

// Setup pool config
const dbConfig: PoolConfig = {
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'real_estate_db',
};

if (process.env.DB_SOCKET_PATH) {
  dbConfig.host = process.env.DB_SOCKET_PATH;
} else {
  dbConfig.host = process.env.DB_HOST || 'localhost';
  dbConfig.port = parseInt(process.env.DB_PORT || '5432');
}

let pool: Pool;
if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });
} else {
  pool = new Pool(dbConfig);
}

let dbConnected = false;
let dbConnectionError = '';

// Helper to update passcode in .env
const envPath = path.resolve(process.cwd(), '.env');
function updatePasscodeInEnv(newPasscode: string) {
  let content = '';
  if (fs.existsSync(envPath)) {
    content = fs.readFileSync(envPath, 'utf8');
  }

  const linePattern = /^ADMIN_PASSCODE=.*$/m;
  if (linePattern.test(content)) {
    content = content.replace(linePattern, `ADMIN_PASSCODE=${newPasscode}`);
  } else {
    if (content && !content.endsWith('\n')) {
      content += '\n';
    }
    content += `ADMIN_PASSCODE=${newPasscode}\n`;
  }

  fs.writeFileSync(envPath, content, 'utf8');
  process.env.ADMIN_PASSCODE = newPasscode;
}

// Database initialization
let initPromise: Promise<boolean> | null = null;

function initDB(): Promise<boolean> {
  if (dbConnected) return Promise.resolve(true);
  if (initPromise) return initPromise;

  initPromise = (async () => {
    dbConnectionError = '';

    // First try to connect to the target database directly
    try {
      const client = await pool.connect();
      client.release();
    } catch (directErr) {
      console.error('Direct database connection failed with error:', directErr);
      console.log(`Direct database connection failed, attempting database creation...`);

      // Only attempt database creation if not using connection string
      if (process.env.DATABASE_URL) {
        console.error('Cannot attempt DB creation when DATABASE_URL is used.');
        dbConnectionError = String(directErr);
        dbConnected = false;
        initPromise = null; // Reset to allow retry
        return false;
      }

      // 1. Try to create the database if it doesn't exist
      const adminPool = new Pool({
        ...dbConfig,
        database: 'postgres', // Connect to default postgres db first
      });

      const targetDb = dbConfig.database || 'real_estate_db';
      try {
        const res = await adminPool.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [targetDb]);
        if (res.rowCount === 0) {
          console.log(`Database "${targetDb}" does not exist. Creating...`);
          await adminPool.query(`CREATE DATABASE ${targetDb}`);
          console.log(`Database "${targetDb}" created successfully.`);
        }
      } catch (err: unknown) {
        dbConnectionError = err instanceof Error ? err.message : String(err);
        dbConnected = false;
        console.error('Error ensuring database exists:', dbConnectionError);
        initPromise = null; // Reset to allow retry
        return false;
      } finally {
        await adminPool.end();
      }

      // 2. Re-initialize pool to the target database
      pool = new Pool(dbConfig);
    }

    let client: PoolClient | undefined = undefined;
    try {
      client = await pool.connect();
      await client.query('BEGIN');

      // Create site_settings table
      await client.query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          id SERIAL PRIMARY KEY,
          logo_text VARCHAR(255) DEFAULT '',
          title VARCHAR(255) DEFAULT 'Luxury Residences',
          phone VARCHAR(100) DEFAULT '',
          email VARCHAR(255) DEFAULT '',
          address TEXT DEFAULT '',
          working_hours VARCHAR(255) DEFAULT '',
          tagline TEXT DEFAULT '',
          background_image TEXT DEFAULT '',
          admin_passcode VARCHAR(255) DEFAULT 'admin123',
          theme VARCHAR(50) DEFAULT 'dark',
          website_link VARCHAR(255) DEFAULT '',
          shadow_color VARCHAR(50) DEFAULT '#fbbf24',
          logo_gradient_start VARCHAR(50) DEFAULT '#ffffff',
          logo_gradient_end VARCHAR(50) DEFAULT '#94a3b8',
          recovery_email VARCHAR(255) DEFAULT 'admin@aurarealty.com',
          recovery_whatsapp VARCHAR(100) DEFAULT '15557891024',
          recovery_phone VARCHAR(100) DEFAULT '+1 (555) 789-1024',
          reset_token VARCHAR(255) DEFAULT NULL,
          reset_token_expires TIMESTAMP DEFAULT NULL
        );
      `);

      // Create property_units table
      await client.query(`
        CREATE TABLE IF NOT EXISTS property_units (
          id VARCHAR(255) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          price NUMERIC NOT NULL,
          location VARCHAR(255) NOT NULL,
          bedrooms INTEGER DEFAULT 2,
          bathrooms INTEGER DEFAULT 2,
          area_sq_mt NUMERIC NOT NULL,
          image_url TEXT NOT NULL,
          description TEXT DEFAULT '',
          status VARCHAR(50) DEFAULT 'available',
          type VARCHAR(50) DEFAULT 'apartment'
        );
      `);

      // Create explanatory_videos table
      await client.query(`
        CREATE TABLE IF NOT EXISTS explanatory_videos (
          id VARCHAR(255) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          youtube_id VARCHAR(100) NOT NULL,
          description TEXT DEFAULT ''
        );
      `);

      // Create rep_portfolio table
      await client.query(`
        CREATE TABLE IF NOT EXISTS rep_portfolio (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          title VARCHAR(255) NOT NULL,
          bio TEXT DEFAULT '',
          photo_url TEXT NOT NULL,
          phone VARCHAR(100) DEFAULT '',
          whatsapp VARCHAR(100) DEFAULT '',
          email VARCHAR(255) DEFAULT '',
          experience_years INTEGER DEFAULT 0,
          units_sold INTEGER DEFAULT 0,
          active_listings_count INTEGER DEFAULT 0,
          achievements TEXT[] DEFAULT '{}'
        );
      `);

      // Create developer_info table
      await client.query(`
        CREATE TABLE IF NOT EXISTS developer_info (
          id SERIAL PRIMARY KEY,
          company_name VARCHAR(255) NOT NULL,
          description TEXT DEFAULT ''
        );
      `);

      // Create developer_benefits table
      await client.query(`
        CREATE TABLE IF NOT EXISTS developer_benefits (
          id VARCHAR(255) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT DEFAULT '',
          icon_name VARCHAR(50)
        );
      `);

      // Create inquiries table
      await client.query(`
        CREATE TABLE IF NOT EXISTS inquiries (
          id SERIAL PRIMARY KEY,
          property_id VARCHAR(255),
          property_title VARCHAR(255),
          property_image TEXT,
          property_price NUMERIC,
          customer_name VARCHAR(255),
          customer_email VARCHAR(255),
          customer_phone VARCHAR(100),
          customer_message TEXT,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Alter table to add admin_passcode if it doesn't exist
      await client.query(`
        ALTER TABLE site_settings 
        ADD COLUMN IF NOT EXISTS admin_passcode VARCHAR(255);
      `);

      // Alter table to add reset_token and reset_token_expires if they don't exist
      await client.query(`
        ALTER TABLE site_settings 
        ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMP DEFAULT NULL;
      `);

      // Alter table to add recovery fields if they don't exist
      await client.query(`
        ALTER TABLE site_settings
        ADD COLUMN IF NOT EXISTS recovery_email VARCHAR(255) DEFAULT 'admin@aurarealty.com',
        ADD COLUMN IF NOT EXISTS recovery_whatsapp VARCHAR(100) DEFAULT '15557891024',
        ADD COLUMN IF NOT EXISTS recovery_phone VARCHAR(100) DEFAULT '+1 (555) 789-1024',
        ADD COLUMN IF NOT EXISTS website_link VARCHAR(255) DEFAULT '',
        ADD COLUMN IF NOT EXISTS shadow_color VARCHAR(50) DEFAULT '#fbbf24',
        ADD COLUMN IF NOT EXISTS logo_gradient_start VARCHAR(50) DEFAULT '#ffffff',
        ADD COLUMN IF NOT EXISTS logo_gradient_end VARCHAR(50) DEFAULT '#94a3b8';
      `);

      // Ensure all VARCHAR columns in site_settings are altered to TEXT to prevent value too long exceptions
      await client.query(`
        ALTER TABLE site_settings ALTER COLUMN logo_text TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN title TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN phone TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN email TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN working_hours TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN admin_passcode TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN theme TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN website_link TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN shadow_color TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN logo_gradient_start TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN logo_gradient_end TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN recovery_email TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN recovery_whatsapp TYPE TEXT;
        ALTER TABLE site_settings ALTER COLUMN recovery_phone TYPE TEXT;
      `);

      // Clean up duplicate site_settings rows, keeping only the one with the smallest id
      const siteSettingsCheck = await client.query('SELECT COUNT(*) FROM site_settings');
      if (parseInt(siteSettingsCheck.rows[0].count) > 1) {
        console.log('Cleaning up duplicate site_settings rows...');
        await client.query(`
          DELETE FROM site_settings 
          WHERE id NOT IN (SELECT MIN(id) FROM site_settings)
        `);
      }

      // Clean up duplicate rep_portfolio rows, keeping only the one with the smallest id
      const repPortfolioCheck = await client.query('SELECT COUNT(*) FROM rep_portfolio');
      if (parseInt(repPortfolioCheck.rows[0].count) > 1) {
        console.log('Cleaning up duplicate rep_portfolio rows...');
        await client.query(`
          DELETE FROM rep_portfolio 
          WHERE id NOT IN (SELECT MIN(id) FROM rep_portfolio)
        `);
      }

      // Clean up duplicate developer_info rows, keeping only the one with the smallest id
      const developerInfoCheck = await client.query('SELECT COUNT(*) FROM developer_info');
      if (parseInt(developerInfoCheck.rows[0].count) > 1) {
        console.log('Cleaning up duplicate developer_info rows...');
        await client.query(`
          DELETE FROM developer_info 
          WHERE id NOT IN (SELECT MIN(id) FROM developer_info)
        `);
      }

      await client.query('COMMIT');
      console.log('Database tables verified/created successfully.');

      // Seed database if empty
      await seedDatabase(pool);

      dbConnected = true;
      return true;

    } catch (err: unknown) {
      if (client) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackErr) {
          console.error('Error rolling back:', rollbackErr);
        }
      }
      dbConnectionError = err instanceof Error ? err.message : String(err);
      dbConnected = false;
      console.error('Error ensuring database exists:', dbConnectionError);
      initPromise = null; // Reset to allow retry
      return false;
    } finally {
      if (client) {
        client.release();
      }
    }
  })();

  return initPromise;
}

async function seedDatabase(dbPool: Pool) {
  // If the database was corrupted with "Loading..." due to the dashboard race condition, restore it
  const corruptedCheck = await dbPool.query("SELECT id FROM site_settings WHERE title = 'Loading...' LIMIT 1");
  if (corruptedCheck.rows.length > 0) {
    console.log('Restoring corrupted site_settings database values...');
    await dbPool.query(`
      UPDATE site_settings
      SET logo_text = $1, title = $2, phone = $3, email = $4, address = $5, working_hours = $6, tagline = $7, theme = $8, website_link = $9, shadow_color = $10, logo_gradient_start = $11, logo_gradient_end = $12, recovery_email = $13, recovery_whatsapp = $14, recovery_phone = $15
      WHERE id = $16
    `, [
      'Pharos',
      'Anubis Real Estate',
      '+201061994510',
      'anubis@ancientegypt.com',
      '9540 Wilshire Blvd, Beverly Hills, CA 90212',
      'Mon - Sat: 9:00 AM - 7:00 PM',
      'Discover Architectural Masterpieces Built Around Your Vision',
      'dark',
      'https://egyptianmuseumcairo.eg',
      '#fbbf24',
      '#9a9c16',
      '#4a525e',
      'mohamedelenna90@gmail.com',
      '+201061994510',
      '+201061994510',
      corruptedCheck.rows[0].id
    ]);
  }

  // Seed site_settings
  const siteCheck = await dbPool.query('SELECT COUNT(*) FROM site_settings');
  if (parseInt(siteCheck.rows[0].count) === 0) {
    console.log('Seeding site_settings...');
    const defaultPasscode = process.env.ADMIN_PASSCODE || 'admin123';
    await dbPool.query(`
      INSERT INTO site_settings (logo_text, title, phone, email, address, working_hours, tagline, background_image, admin_passcode, theme, website_link, shadow_color, logo_gradient_start, logo_gradient_end, recovery_email, recovery_whatsapp, recovery_phone)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    `, [
      'AURA REALTY',
      'Aura Luxury Real Estate',
      '+1 (555) 789-1024',
      'alexander@aurarealty.com',
      '9540 Wilshire Blvd, Beverly Hills, CA 90212',
      'Mon - Sat: 9:00 AM - 7:00 PM',
      'Discover Architectural Masterpieces Built Around Your Vision',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
      defaultPasscode,
      'dark',
      'https://www.southparkstudios.com',
      '#fbbf24',
      '#ffffff',
      '#94a3b8',
      'admin@aurarealty.com',
      '15557891024',
      '+1 (555) 789-1024'
    ]);
  }

  // Seed property_units
  const unitsCheck = await dbPool.query('SELECT COUNT(*) FROM property_units');
  if (parseInt(unitsCheck.rows[0].count) === 0) {
    console.log('Seeding property_units...');
    const defaultUnits = [
      {
        id: 'unit-1',
        title: 'The Obsidian Pavilion',
        price: 4850000,
        location: 'Beverly Crest, Los Angeles',
        bedrooms: 5,
        bathrooms: 6,
        areaSqMt: 6200,
        imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
        description: 'A striking architectural statement utilizing dark concrete, steel frame, and expansive glass panels. Features a private infinity pool overlooking the canyon, state-of-the-art automation, and custom Italian finishes throughout.',
        status: 'available',
        type: 'villa'
      },
      {
        id: 'unit-2',
        title: 'Aura Heights Penthouse',
        price: 2950000,
        location: 'Downtown Core, Los Angeles',
        bedrooms: 3,
        bathrooms: 3.5,
        areaSqMt: 3100,
        imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
        description: 'Perched on the 48th floor, this duplex penthouse offers 360-degree skyline views. Wrap-around terraces, soaring 18ft ceilings, private elevator access, and a custom chef kitchen with Gaggenau appliances.',
        status: 'available',
        type: 'penthouse'
      },
      {
        id: 'unit-3',
        title: 'Elysian Valley Villa',
        price: 3600000,
        location: 'Bel Air, Los Angeles',
        bedrooms: 4,
        bathrooms: 5,
        areaSqMt: 4800,
        imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
        description: 'A seamless blend of indoor-outdoor living. Pocket glass doors open to manicured gardens, outdoor fireplace, and private spa. Exceptional security features and highly private layout.',
        status: 'available',
        type: 'villa'
      },
      {
        id: 'unit-4',
        title: 'The Larchmont Townhouse',
        price: 1850000,
        location: 'Hancock Park, Los Angeles',
        bedrooms: 3,
        bathrooms: 3,
        areaSqMt: 2400,
        imageUrl: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
        description: 'Elegant contemporary townhouse in a tree-lined neighborhood. Multi-level floorplan with private rooftop deck, dedicated study room, and secure subterranean private double-car garage.',
        status: 'sold',
        type: 'townhouse'
      }
    ];

    for (const u of defaultUnits) {
      await dbPool.query(`
        INSERT INTO property_units (id, title, price, location, bedrooms, bathrooms, area_sq_mt, image_url, description, status, type)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [u.id, u.title, u.price, u.location, u.bedrooms, u.bathrooms, u.areaSqMt, u.imageUrl, u.description, u.status, u.type]);
    }
  }

  // Seed explanatory_videos
  const videosCheck = await dbPool.query('SELECT COUNT(*) FROM explanatory_videos');
  if (parseInt(videosCheck.rows[0].count) === 0) {
    console.log('Seeding explanatory_videos...');
    const defaultVideos = [
      {
        id: 'video-1',
        title: 'Touring the Obsidian Pavilion - Modern Architecture at its Finest',
        youtubeId: 'dQw4w9WgXcQ',
        description: 'A comprehensive walkthrough showcasing the indoor-outdoor flow, structural innovation, and unique materiality of our flagship listing.'
      },
      {
        id: 'video-2',
        title: 'The Developer Vision: Sustainability & Longevity',
        youtubeId: 'L_LUpne5fbg',
        description: 'An inside look at our construction engineering processes, showing the structural foundation, insulation, and high-efficiency HVAC design.'
      }
    ];

    for (const v of defaultVideos) {
      await dbPool.query(`
        INSERT INTO explanatory_videos (id, title, youtube_id, description)
        VALUES ($1, $2, $3, $4)
      `, [v.id, v.title, v.youtubeId, v.description]);
    }
  }

  // Seed rep_portfolio
  const repCheck = await dbPool.query('SELECT COUNT(*) FROM rep_portfolio');
  if (parseInt(repCheck.rows[0].count) === 0) {
    console.log('Seeding rep_portfolio...');
    await dbPool.query(`
      INSERT INTO rep_portfolio (name, title, bio, photo_url, phone, whatsapp, email, experience_years, units_sold, active_listings_count, achievements)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `, [
      'Alexander Vance',
      'Executive Vice President of Sales',
      'With over 12 years of specialized luxury sales experience in the Los Angeles area, Alexander has facilitated over $450 Million in volume. His philosophy centers on absolute discretion, transparency, and data-driven market insight. By treating real estate acquisitions as both lifestyle decisions and legacy investments, he ensures his clients secure exceptional assets under optimal terms.',
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
      '+1 (555) 789-1024',
      '15557891024',
      'alexander@aurarealty.com',
      12,
      320,
      15,
      [
        'Top 1% Luxury Producer nationwide (2021-2025)',
        'Member of the National Elite Broker Alliance',
        'Certified International Property Specialist (CIPS)'
      ]
    ]);
  }

  // Seed developer_info
  const devCheck = await dbPool.query('SELECT COUNT(*) FROM developer_info');
  if (parseInt(devCheck.rows[0].count) === 0) {
    console.log('Seeding developer_info...');
    await dbPool.query(`
      INSERT INTO developer_info (company_name, description)
      VALUES ($1, $2)
    `, [
      'Aura Developments',
      'Aura Developments is an award-winning premium developer focused on residential masterpieces. For over 15 years, we have pushed the boundaries of modern engineering, integrating sustainable architecture, advanced home automation, and artisanal construction practices to deliver structures of lasting beauty and legacy value.'
    ]);
  }

  // Seed developer_benefits
  const benefitsCheck = await dbPool.query('SELECT COUNT(*) FROM developer_benefits');
  if (parseInt(benefitsCheck.rows[0].count) === 0) {
    console.log('Seeding developer_benefits...');
    const defaultBenefits = [
      {
        id: 'benefit-1',
        title: 'Uncompromised Engineering Quality',
        description: 'Our structures utilize reinforced post-tensioned concrete, high-efficiency thermal insulation, and double-glazed low-emissivity glass to exceed building standards and guarantee decades of durability.',
        iconName: 'Shield'
      },
      {
        id: 'benefit-2',
        title: 'Bespoke Interior Customization',
        description: 'Buying early-stage enables custom material selection. From premium Carrara marble selections to oak flooring finishes and bespoke lighting schematics, we adapt the space to your preferences.',
        iconName: 'Award'
      },
      {
        id: 'benefit-3',
        title: 'Flexible and Interest-Free Installments',
        description: 'We offer structured payment schemes tailored around construction milestones, starting with 10% booking fee, with transparent, developer-backed interest-free schedules.',
        iconName: 'Coins'
      },
      {
        id: 'benefit-4',
        title: 'Guaranteed On-Time Handover',
        description: 'Backed by escrow security, we pledge a contractual completion guarantee. Every project has met its deadline, backed by strict delay-compensation provisions.',
        iconName: 'Clock'
      }
    ];

    for (const b of defaultBenefits) {
      await dbPool.query(`
        INSERT INTO developer_benefits (id, title, description, icon_name)
        VALUES ($1, $2, $3, $4)
      `, [b.id, b.title, b.description, b.iconName]);
    }
  }
  console.log('Database seeding verified/completed.');
}

// REST Endpoints
app.get('/api/db', async (_req, res) => {
  if (!dbConnected) {
    // Try to reconnect/initialize once
    console.log('Database not connected. Attempting reconnection...');
    const success = await initDB();
    if (!success) {
      return res.status(503).json({
        dbError: true,
        error: 'Database Connection Failed',
        message: 'The Express server could not connect to your PostgreSQL database. Please make sure PostgreSQL is running and the database connection settings in the .env file are correct.',
        details: dbConnectionError
      });
    }
  }

  try {
    const siteSettingsRes = await pool.query('SELECT * FROM site_settings ORDER BY id ASC LIMIT 1');
    const propertyUnitsRes = await pool.query('SELECT * FROM property_units');
    const explanatoryVideosRes = await pool.query('SELECT * FROM explanatory_videos');
    const repPortfolioRes = await pool.query('SELECT * FROM rep_portfolio ORDER BY id ASC LIMIT 1');
    const developerInfoRes = await pool.query('SELECT * FROM developer_info ORDER BY id ASC LIMIT 1');
    const developerBenefitsRes = await pool.query('SELECT * FROM developer_benefits');

    const siteSettings = siteSettingsRes.rows[0] || {};
    const repPortfolio = repPortfolioRes.rows[0] || { achievements: [] };
    const developerInfo = developerInfoRes.rows[0] || {};

    const dbResponse = {
      backgroundImage: siteSettings.background_image || '',
      siteInfo: {
        logoText: siteSettings.logo_text || '',
        title: siteSettings.title || '',
        phone: siteSettings.phone || '',
        email: siteSettings.email || '',
        address: siteSettings.address || '',
        workingHours: siteSettings.working_hours || '',
        tagline: siteSettings.tagline || '',
        theme: siteSettings.theme || 'dark',
        websiteLink: siteSettings.website_link || 'https://www.southparkstudios.com',
        shadowColor: siteSettings.shadow_color || '#fbbf24',
        logoGradientStart: siteSettings.logo_gradient_start || '#ffffff',
        logoGradientEnd: siteSettings.logo_gradient_end || '#94a3b8',
        recoveryEmail: siteSettings.recovery_email || 'admin@aurarealty.com',
        recoveryWhatsapp: siteSettings.recovery_whatsapp || '15557891024',
        recoveryPhone: siteSettings.recovery_phone || '+1 (555) 789-1024',
      },
      units: propertyUnitsRes.rows.map(row => ({
        id: row.id,
        title: row.title,
        price: Number(row.price),
        location: row.location,
        bedrooms: row.bedrooms,
        bathrooms: Number(row.bathrooms),
        areaSqMt: row.area_sq_mt,
        imageUrl: row.image_url,
        description: row.description,
        status: row.status,
        type: row.type,
      })),
      videos: explanatoryVideosRes.rows.map(row => ({
        id: row.id,
        title: row.title,
        youtubeId: row.youtube_id,
        description: row.description,
      })),
      repPortfolio: {
        name: repPortfolio.name || '',
        title: repPortfolio.title || '',
        bio: repPortfolio.bio || '',
        photoUrl: repPortfolio.photo_url || '',
        phone: repPortfolio.phone || '',
        whatsapp: repPortfolio.whatsapp || '',
        email: repPortfolio.email || '',
        experienceYears: repPortfolio.experience_years || 0,
        unitsSold: repPortfolio.units_sold || 0,
        activeListingsCount: repPortfolio.active_listings_count || 0,
        achievements: repPortfolio.achievements || [],
      },
      developerInfo: {
        companyName: developerInfo.company_name || '',
        description: developerInfo.description || '',
        benefits: developerBenefitsRes.rows.map(row => ({
          id: row.id,
          title: row.title,
          description: row.description,
          iconName: row.icon_name,
        })),
      },
    };

    res.json(dbResponse);
  } catch (err: unknown) {
    console.error('Error fetching database:', err);
    res.status(500).json({ error: 'Internal server error', details: err instanceof Error ? err.message : String(err) });
  }
});

app.post('/api/db', async (req, res) => {
  if (!dbConnected) {
    return res.status(503).json({ error: 'Database is offline' });
  }

  const db = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Update site settings
    const siteSettingsCount = await client.query('SELECT COUNT(*) FROM site_settings');
    if (parseInt(siteSettingsCount.rows[0].count) === 0) {
      const defaultPasscode = process.env.ADMIN_PASSCODE || 'admin123';
      await client.query(`
        INSERT INTO site_settings (logo_text, title, phone, email, address, working_hours, tagline, background_image, admin_passcode, theme, website_link, shadow_color, logo_gradient_start, logo_gradient_end, recovery_email, recovery_whatsapp, recovery_phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      `, [
        db.siteInfo.logoText,
        db.siteInfo.title,
        db.siteInfo.phone,
        db.siteInfo.email,
        db.siteInfo.address,
        db.siteInfo.workingHours,
        db.siteInfo.tagline,
        db.backgroundImage,
        defaultPasscode,
        db.siteInfo.theme || 'dark',
        db.siteInfo.websiteLink || 'https://www.southparkstudios.com',
        db.siteInfo.shadowColor || '#fbbf24',
        db.siteInfo.logoGradientStart || '#ffffff',
        db.siteInfo.logoGradientEnd || '#94a3b8',
        db.siteInfo.recoveryEmail || 'admin@aurarealty.com',
        db.siteInfo.recoveryWhatsapp || '15557891024',
        db.siteInfo.recoveryPhone || '+1 (555) 789-1024'
      ]);
    } else {
      await client.query(`
        UPDATE site_settings
        SET logo_text=$1, title=$2, phone=$3, email=$4, address=$5, working_hours=$6, tagline=$7, background_image=$8, theme=$9, website_link=$10, shadow_color=$11, logo_gradient_start=$12, logo_gradient_end=$13, recovery_email=$14, recovery_whatsapp=$15, recovery_phone=$16
        WHERE id = (SELECT MIN(id) FROM site_settings)
      `, [
        db.siteInfo.logoText,
        db.siteInfo.title,
        db.siteInfo.phone,
        db.siteInfo.email,
        db.siteInfo.address,
        db.siteInfo.workingHours,
        db.siteInfo.tagline,
        db.backgroundImage,
        db.siteInfo.theme || 'dark',
        db.siteInfo.websiteLink || 'https://www.southparkstudios.com',
        db.siteInfo.shadowColor || '#fbbf24',
        db.siteInfo.logoGradientStart || '#ffffff',
        db.siteInfo.logoGradientEnd || '#94a3b8',
        db.siteInfo.recoveryEmail || 'admin@aurarealty.com',
        db.siteInfo.recoveryWhatsapp || '15557891024',
        db.siteInfo.recoveryPhone || '+1 (555) 789-1024'
      ]);
    }

    // 2. Sync property units
    await client.query('DELETE FROM property_units');
    if (db.units && Array.isArray(db.units)) {
      for (const u of db.units) {
        await client.query(`
          INSERT INTO property_units (id, title, price, location, bedrooms, bathrooms, area_sq_mt, image_url, description, status, type)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [u.id, u.title, u.price, u.location, u.bedrooms, u.bathrooms, u.areaSqMt, u.imageUrl, u.description, u.status, u.type]);
      }
    }

    // 3. Sync explanatory videos
    await client.query('DELETE FROM explanatory_videos');
    if (db.videos && Array.isArray(db.videos)) {
      for (const v of db.videos) {
        await client.query(`
          INSERT INTO explanatory_videos (id, title, youtube_id, description)
          VALUES ($1, $2, $3, $4)
        `, [v.id, v.title, v.youtubeId, v.description]);
      }
    }

    // 4. Update rep portfolio
    const repCount = await client.query('SELECT COUNT(*) FROM rep_portfolio');
    if (parseInt(repCount.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO rep_portfolio (name, title, bio, photo_url, phone, whatsapp, email, experience_years, units_sold, active_listings_count, achievements)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [
        db.repPortfolio.name,
        db.repPortfolio.title,
        db.repPortfolio.bio,
        db.repPortfolio.photoUrl,
        db.repPortfolio.phone,
        db.repPortfolio.whatsapp,
        db.repPortfolio.email,
        db.repPortfolio.experienceYears,
        db.repPortfolio.unitsSold,
        db.repPortfolio.activeListingsCount,
        db.repPortfolio.achievements
      ]);
    } else {
      await client.query(`
        UPDATE rep_portfolio
        SET name=$1, title=$2, bio=$3, photo_url=$4, phone=$5, whatsapp=$6, email=$7, experience_years=$8, units_sold=$9, active_listings_count=$10, achievements=$11
        WHERE id = (SELECT MIN(id) FROM rep_portfolio)
      `, [
        db.repPortfolio.name,
        db.repPortfolio.title,
        db.repPortfolio.bio,
        db.repPortfolio.photoUrl,
        db.repPortfolio.phone,
        db.repPortfolio.whatsapp,
        db.repPortfolio.email,
        db.repPortfolio.experienceYears,
        db.repPortfolio.unitsSold,
        db.repPortfolio.activeListingsCount,
        db.repPortfolio.achievements
      ]);
    }

    // 5. Update developer info & benefits
    const devCount = await client.query('SELECT COUNT(*) FROM developer_info');
    if (parseInt(devCount.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO developer_info (company_name, description) VALUES ($1, $2)
      `, [db.developerInfo.companyName, db.developerInfo.description]);
    } else {
      await client.query(`
        UPDATE developer_info
        SET company_name=$1, description=$2
        WHERE id = (SELECT MIN(id) FROM developer_info)
      `, [db.developerInfo.companyName, db.developerInfo.description]);
    }

    await client.query('DELETE FROM developer_benefits');
    if (db.developerInfo?.benefits && Array.isArray(db.developerInfo.benefits)) {
      for (const b of db.developerInfo.benefits) {
        await client.query(`
          INSERT INTO developer_benefits (id, title, description, icon_name)
          VALUES ($1, $2, $3, $4)
        `, [b.id, b.title, b.description, b.iconName]);
      }
    }

    await client.query('COMMIT');
    res.json({ success: true });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error saving database:', err);
    res.status(500).json({ error: 'Internal server error during save' });
  } finally {
    client.release();
  }
});

// Admin Passcode APIs
app.post('/api/admin/login', async (req, res) => {
  const { passcode } = req.body;
  let currentPasscode = process.env.ADMIN_PASSCODE || 'admin123';

  try {
    const siteSettingsRes = await pool.query('SELECT admin_passcode FROM site_settings ORDER BY id ASC LIMIT 1');
    if (siteSettingsRes.rows.length > 0 && siteSettingsRes.rows[0].admin_passcode) {
      currentPasscode = siteSettingsRes.rows[0].admin_passcode;
    }
  } catch (err) {
    console.error('Error reading passcode from DB:', err);
  }

  if (passcode === currentPasscode) {
    res.json({ success: true });
  } else {
    res.json({ success: false });
  }
});

app.post('/api/admin/change-password', async (req, res) => {
  const { currentPasscode, newPasscode } = req.body;
  let storedPasscode = process.env.ADMIN_PASSCODE || 'admin123';

  try {
    const siteSettingsRes = await pool.query('SELECT admin_passcode FROM site_settings ORDER BY id ASC LIMIT 1');
    if (siteSettingsRes.rows.length > 0 && siteSettingsRes.rows[0].admin_passcode) {
      storedPasscode = siteSettingsRes.rows[0].admin_passcode;
    }
  } catch (err) {
    console.error('Error reading passcode from DB:', err);
  }

  if (currentPasscode !== storedPasscode) {
    return res.status(400).json({ success: false, error: 'Current passcode is incorrect.' });
  }

  if (!newPasscode || newPasscode.trim().length < 4) {
    return res.status(400).json({ success: false, error: 'New passcode must be at least 4 characters long.' });
  }

  try {
    // 1. Update in database (updating all rows to make sure they are in sync)
    const result = await pool.query('UPDATE site_settings SET admin_passcode = $1', [newPasscode]);

    // 2. If no rows were updated (e.g. table is empty), insert one
    if (result.rowCount === 0) {
      await pool.query('INSERT INTO site_settings (admin_passcode) VALUES ($1)', [newPasscode]);
    }

    // 3. Also update in .env and in-memory for dev fallback (safely catch error if filesystem is read-only)
    try {
      updatePasscodeInEnv(newPasscode);
    } catch (envErr) {
      console.warn('Could not write passcode to .env file (expected in container environment):', envErr);
      // Ensure in-memory is updated even if file write fails
      process.env.ADMIN_PASSCODE = newPasscode;
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Error updating passcode:', err);
    res.status(500).json({ success: false, error: 'Failed to update passcode.' });
  }
});

// Passcode Reset Recovery APIs
app.post('/api/admin/request-reset', async (req, res) => {
  const { method } = req.body;
  console.log(`[RESET FLOW] Received request-reset request. Method: ${method}`);
  try {
    console.log('[RESET FLOW] Querying site settings...');
    const siteSettingsRes = await pool.query('SELECT * FROM site_settings ORDER BY id ASC LIMIT 1');
    const settings = siteSettingsRes.rows[0];
    if (!settings) {
      console.log('[RESET FLOW] Site settings not found.');
      return res.status(404).json({ success: false, error: 'Site settings not found.' });
    }

    const recoveryEmail = settings.recovery_email || 'admin@aurarealty.com';

    console.log('[RESET FLOW] Verifying cooldown...');
    // 60 seconds cooldown check to prevent race conditions
    if (settings.reset_token_expires) {
      const lastExpires = new Date(settings.reset_token_expires);
      const lastCreated = new Date(lastExpires.getTime() - 15 * 60 * 1000);
      const diffMs = Date.now() - lastCreated.getTime();
      const cooldownMs = 60 * 1000;
      if (diffMs > 0 && diffMs < cooldownMs) {
        const remaining = Math.ceil((cooldownMs - diffMs) / 1000);
        console.log(`[RESET FLOW] Cooldown active. Remaining: ${remaining}s`);
        return res.status(429).json({
          success: false,
          error: `Please wait ${remaining} seconds before requesting another reset link.`
        });
      }
    }

    console.log('[RESET FLOW] Generating secure reset token...');
    // Generate a secure 32-character hex reset token
    const crypto = await import('crypto');
    const token = crypto.randomBytes(16).toString('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    console.log('[RESET FLOW] Saving token to database...');
    await pool.query(
      'UPDATE site_settings SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
      [token, expires, settings.id]
    );
    console.log('[RESET FLOW] Token saved successfully.');

    // Get origin to construct reset link
    const protocol = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const host = req.get('host') || 'localhost:5000';
    const origin = host.includes('localhost')
      ? 'http://localhost:5173'
      : `${protocol}://${host}`;
    const resetUrl = `${origin}/admin?resetToken=${token}`;

    if (method !== 'email') {
      return res.status(400).json({ success: false, error: 'Invalid recovery method. Only email is supported.' });
    }

    // Send Real Transactional Email using Nodemailer
    let simulated = false;
    let apiSuccess = false;
    let apiErrorMsg = '';

    const emailBody = `
========================================
[OUTGOING RESET EMAIL TRIGGERED VIA NODEMAILER]
To: ${recoveryEmail}
Subject: Brokerage Workspace Passcode Reset Request
Date: ${new Date().toUTCString()}
----------------------------------------
Hello Alexander,

We received a request to reset your passcode for the Brokerage Workspace.
Please click the link below to define your new passcode. This link is valid for 15 minutes:

${resetUrl}

If you did not request this reset, please ignore this email.
========================================
      `;
    console.log(emailBody);

    const isPlaceholderSmtp = !process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-gmail-address@gmail.com' || !process.env.EMAIL_PASS || process.env.EMAIL_PASS === 'your-16-character-google-app-password';

    if (isPlaceholderSmtp) {
      console.log('[RESET FLOW] Gmail SMTP credentials are placeholders. Using simulated email fallback.');
      simulated = true;
      apiSuccess = true;
    } else {
      try {
        const fromAddress = `"Real Estate Workspace Support" <${process.env.EMAIL_USER}>`;
        const info = await transporter.sendMail({
          from: fromAddress,
          to: recoveryEmail,
          subject: 'Brokerage Workspace Passcode Reset Request',
          text: `Hello ${portfolioName},\n\nWe received a request to reset your passcode for the Brokerage Workspace.\nPlease click the link below to define your new passcode. This link is valid for 15 minutes:\n\n${resetUrl}\n\nIf you did not request this reset, please ignore this email.`,
          html: `<p>Hello ${portfolioName},</p><p>We received a request to reset your passcode for the Brokerage Workspace.</p><p>Please click the link below to define your new passcode. This link is valid for 15 minutes:</p><p><a href="${resetUrl}">Reset Passcode</a></p><p>If you did not request this reset, please ignore this email.</p>`,
        });

        console.log('[RESET FLOW] Message sent via Nodemailer: %s', info.messageId);
        apiSuccess = true;
      } catch (err: any) {
        console.error('[RESET FLOW] Error while sending mail (falling back to simulation):', err);
        // If SMTP fails, we'll log it and let them use the browser simulation so they aren't blocked!
        simulated = true;
        apiSuccess = true;
        apiErrorMsg = err.message || 'SMTP send failed.';
      }
    }

    return res.json({
      success: apiSuccess,
      method: 'email',
      email: recoveryEmail,
      simulatedEmailBody: simulated ? emailBody : undefined,
      resetUrl: resetUrl,
      error: isPlaceholderSmtp ? 'SMTP not configured' : (apiSuccess && !simulated ? undefined : apiErrorMsg)
    });
  } catch (err) {
    console.error('Error generating reset token:', err);
    res.status(500).json({ success: false, error: 'Failed to process password reset request.' });
  }
});

app.post('/api/admin/verify-reset-token', async (req, res) => {
  const { token } = req.body;
  console.log(`[RESET FLOW] Received verify-reset-token request for token: ${token?.substring(0, 8)}...`);
  if (!token) {
    console.log('[RESET FLOW] Verification failed: Token is missing.');
    return res.status(400).json({ valid: false, error: 'Token is required.' });
  }
  try {
    console.log('[RESET FLOW] Querying site settings for token...');
    const resSettings = await pool.query(
      'SELECT reset_token, reset_token_expires FROM site_settings WHERE reset_token = $1 LIMIT 1',
      [token]
    );
    if (resSettings.rows.length === 0) {
      console.log('[RESET FLOW] Verification failed: Token not found in database.');
      return res.json({ valid: false, error: 'Invalid or expired reset token.' });
    }
    const settings = resSettings.rows[0];
    const expiry = new Date(settings.reset_token_expires);
    console.log(`[RESET FLOW] Token found. Expiry: ${expiry.toISOString()}. Current: ${new Date().toISOString()}`);
    if (expiry < new Date()) {
      console.log('[RESET FLOW] Verification failed: Token has expired.');
      return res.json({ valid: false, error: 'Reset token has expired (15 minutes limit).' });
    }
    console.log('[RESET FLOW] Verification successful.');
    res.json({ valid: true });
  } catch (err) {
    console.error('[RESET FLOW] Error verifying token:', err);
    res.status(500).json({ valid: false, error: 'Server error verifying token.' });
  }
});

app.post('/api/admin/reset-password', async (req, res) => {
  const { token, newPasscode } = req.body;
  console.log(`[RESET FLOW] Received reset-password request for token: ${token?.substring(0, 8)}...`);
  if (!token || !newPasscode || newPasscode.trim().length < 4) {
    console.log('[RESET FLOW] Reset failed: Missing token or passcode too short.');
    return res.status(400).json({ success: false, error: 'Token and a valid passcode (min 4 characters) are required.' });
  }
  try {
    console.log('[RESET FLOW] Querying site settings for token...');
    const resSettings = await pool.query(
      'SELECT id, reset_token, reset_token_expires FROM site_settings WHERE reset_token = $1 LIMIT 1',
      [token]
    );
    if (resSettings.rows.length === 0) {
      console.log('[RESET FLOW] Reset failed: Token not found in database.');
      return res.status(400).json({ success: false, error: 'Invalid reset token.' });
    }
    const settings = resSettings.rows[0];
    const expiry = new Date(settings.reset_token_expires);
    if (expiry < new Date()) {
      console.log('[RESET FLOW] Reset failed: Token has expired.');
      return res.status(400).json({ success: false, error: 'Reset token has expired.' });
    }

    // 1. Update database passcode and clear token
    await pool.query(
      'UPDATE site_settings SET admin_passcode = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2',
      [newPasscode, settings.id]
    );

    // 2. Also sync to .env file
    try {
      updatePasscodeInEnv(newPasscode);
    } catch (envErr) {
      console.warn('Could not write passcode to .env file:', envErr);
      process.env.ADMIN_PASSCODE = newPasscode;
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Error resetting passcode:', err);
    res.status(500).json({ success: false, error: 'Server error resetting passcode.' });
  }
});

// Helper to validate WhatsApp number using wavalidator.com
async function validateWhatsAppNumber(phone: string): Promise<{ valid: boolean; error?: string }> {
  const apiKey = process.env.WAVALIDATOR_API_KEY;
  if (!apiKey) {
    console.warn('WAVALIDATOR_API_KEY is not configured in .env.');
    return { valid: false, error: 'WhatsApp validation is currently unavailable (missing API key).' };
  }

  // format: digits only (no spaces, no +, no leading zeros)
  const sanitizedPhone = phone.replace(/\D/g, '').replace(/^0+/, '');

  if (!sanitizedPhone) {
    return { valid: false, error: 'Phone number format is invalid.' };
  }

  try {
    const response = await fetch('https://wavalidator.com/api/v1/validate/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone_number: sanitizedPhone
      })
    });

    if (!response.ok) {
      console.error(`wavalidator API responded with status ${response.status}`);
      return { valid: false, error: 'WhatsApp validation service responded with an error.' };
    }

    const result = await response.json() as any;

    if (result && result.status === 'valid') {
      console.log('✓ Number has WhatsApp!');
      return { valid: true };
    } else {
      console.log('✗ Number does not have WhatsApp');
      return { valid: false, error: 'This number is not a current whatsapp number' };
    }
  } catch (err: any) {
    console.error('Error during wavalidator API request:', err);
    return { valid: false, error: `Could not complete WhatsApp validation: ${err.message || err}` };
  }
}

// Inquiry APIs
app.get('/api/inquiries', async (_req, res) => {
  try {
    const inquiriesRes = await pool.query('SELECT * FROM inquiries ORDER BY created_at DESC');
    const inquiries = inquiriesRes.rows.map(row => ({
      id: row.id,
      propertyId: row.property_id || '',
      propertyTitle: row.property_title || '',
      propertyImage: row.property_image || '',
      propertyPrice: Number(row.property_price || 0),
      customerName: row.customer_name || '',
      customerEmail: row.customer_email || '',
      customerPhone: row.customer_phone || '',
      customerMessage: row.customer_message || '',
      isRead: row.is_read || false,
      createdAt: row.created_at
    }));
    res.json(inquiries);
  } catch (err: any) {
    console.error('Error fetching inquiries:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

app.post('/api/inquiries', async (req, res) => {
  const {
    propertyId,
    propertyTitle,
    propertyImage,
    propertyPrice,
    customerName,
    customerEmail,
    customerPhone,
    customerMessage,
    hasWhatsApp
  } = req.body;

  try {
    if (hasWhatsApp) {
      const validationResult = await validateWhatsAppNumber(customerPhone);
      if (!validationResult.valid) {
        return res.status(400).json({ success: false, error: validationResult.error || 'This number is not a current whatsapp number' });
      }
    }

    const result = await pool.query(`
      INSERT INTO inquiries (
        property_id,
        property_title,
        property_image,
        property_price,
        customer_name,
        customer_email,
        customer_phone,
        customer_message
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `, [
      propertyId,
      propertyTitle,
      propertyImage,
      propertyPrice,
      customerName,
      customerEmail,
      customerPhone,
      customerMessage
    ]);
    res.json({ success: true, inquiryId: result.rows[0].id });
  } catch (err: any) {
    console.error('Error creating inquiry:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

app.put('/api/inquiries/:id/read', async (req, res) => {
  const { id } = req.params;
  const { isRead } = req.body;

  try {
    await pool.query('UPDATE inquiries SET is_read = $1 WHERE id = $2', [isRead, id]);
    res.json({ success: true });
  } catch (err: any) {
    console.error('Error updating inquiry status:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

app.delete('/api/inquiries/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query('DELETE FROM inquiries WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err: any) {
    console.error('Error deleting inquiry:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// Serve static frontend files in production
const distPath = path.join(process.cwd(), 'dist');
app.use(express.static(distPath));

app.get(/^\/(?!api).*/, (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  try {
    await initDB();
  } catch (e) {
    console.error('Failed to init DB on startup:', e);
  }
});
=======
if (env.apm.serviceName && env.apm.serverUrl) {
  apm.start({
    serviceName: env.apm.serviceName,
    apiKey: env.apm.apiKey,
    serverUrl: env.apm.serverUrl,
    environment: env.apm.environment,
  });
}

import { createApp } from './app';

const app = createApp();
const server = app.listen(env.port, () => {
  console.log(`Real Estate backend running on port ${env.port} (${env.nodeEnv})`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
>>>>>>> Stashed changes
