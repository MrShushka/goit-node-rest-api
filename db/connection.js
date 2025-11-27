import dotenv from "dotenv";
dotenv.config();

import { Sequelize, DataTypes } from "sequelize";

let rawUrl = process.env.DATABASE_URL || "";

if (!rawUrl) {
  console.error(
    "Missing DATABASE_URL environment variable. Please set DATABASE_URL and restart."
  );
  process.exit(1);
}

// Витягуємо host для діагностики (не виводити весь URL у публічні логи)
try {
  const maybeUrl = rawUrl.includes("postgres")
    ? rawUrl
    : `postgres://${rawUrl}`;
  const host = new URL(maybeUrl).hostname;
  console.log("Attempting DB host:", host);
} catch (e) {
  console.log("Unable to parse host from DATABASE_URL for debug.");
}

const idx = rawUrl.search(/postgres(ql)?:\/\//);
if (idx === -1) {
  console.error(
    "DATABASE_URL does not contain a valid postgres:// or postgresql:// URL."
  );
  process.exit(1);
}

const DATABASE_URL = rawUrl.slice(idx);

const useSsl =
  process.env.DB_SSL === "true" ||
  process.env.NODE_ENV === "production" ||
  DATABASE_URL.includes("render.com");

const sequelizeOptions = {
  dialect: "postgres",
  logging: false,
  dialectOptions: {},
};

if (useSsl) {
  sequelizeOptions.dialectOptions = {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  };
}

const sequelize = new Sequelize(DATABASE_URL, sequelizeOptions);

const Contact = sequelize.define(
  "contact",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    favorite: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: "contacts", timestamps: false }
);

(async function initDB() {
  try {
    await sequelize.authenticate();
    console.log("Database connection successful");
    await sequelize.sync();
    console.log("Contacts table is ready");
  } catch (error) {
    console.error("Database connection error:", error);
    process.exit(1);
  }
})();

export { sequelize, Contact };
