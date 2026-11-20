import knex from 'knex';
import { knexConfig } from './knexfile';

export const db = knex(knexConfig);
export const runMigrations = () => db.migrate.latest();
export const closeKnex = () => db.destroy();

