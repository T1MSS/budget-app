import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'budgetapp.db';
let db: SQLite.SQLiteDatabase | null = null;

export const initializeDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
    `);
    await createTables();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

const createTables = async () => {
  if (!db) return;

  try {
    // Users table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        currency TEXT DEFAULT 'USD',
        theme TEXT DEFAULT 'auto',
        biometric_enabled BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Expenses table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        date DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
      CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON expenses(user_id, date);
      CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
    `);

    // Budget table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS budget (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        weekly_limit REAL NOT NULL,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
      CREATE INDEX IF NOT EXISTS idx_budget_user_date ON budget(user_id, start_date);
    `);

    // Savings Goals table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS savings_goals (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL DEFAULT 0,
        due_date DATETIME,
        priority TEXT NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
      CREATE INDEX IF NOT EXISTS idx_savings_user ON savings_goals(user_id);
    `);

    // Bills table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS bills (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        amount REAL NOT NULL,
        due_date DATETIME NOT NULL,
        category TEXT NOT NULL,
        is_paid BOOLEAN DEFAULT 0,
        description TEXT,
        reminder_days_before INTEGER DEFAULT 3,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
      CREATE INDEX IF NOT EXISTS idx_bills_user_due ON bills(user_id, due_date);
    `);

    // AI Insights table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ai_insights (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        actionable BOOLEAN DEFAULT 0,
        suggested_action TEXT,
        severity TEXT NOT NULL,
        generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
      CREATE INDEX IF NOT EXISTS idx_insights_user_date ON ai_insights(user_id, generated_at DESC);
    `);

    // Spending patterns table (cache)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS spending_patterns (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        category TEXT NOT NULL,
        total_spent REAL NOT NULL,
        percentage REAL NOT NULL,
        trend TEXT NOT NULL,
        week_over_week REAL NOT NULL,
        calculated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
      CREATE INDEX IF NOT EXISTS idx_patterns_user ON spending_patterns(user_id);
    `);

    // Push notifications table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        bill_id TEXT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        is_sent BOOLEAN DEFAULT 0,
        scheduled_for DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(bill_id) REFERENCES bills(id)
      );
      CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_sent);
    `);

    console.log('All tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
};

export const resetDatabase = async () => {
  if (!db) return;

  try {
    const tables = [
      'notifications',
      'spending_patterns',
      'ai_insights',
      'bills',
      'savings_goals',
      'budget',
      'expenses',
      'users',
    ];

    for (const table of tables) {
      await db.execAsync(`DROP TABLE IF EXISTS ${table}`);
    }

    await createTables();
    console.log('Database reset successfully');
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
};

export const closeDatabase = async () => {
  if (db) {
    await db.closeAsync();
    db = null;
  }
};
