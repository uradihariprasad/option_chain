import {
  pgTable,
  serial,
  text,
  integer,
  real,
  timestamp,
  jsonb,
  boolean,
  varchar,
  bigint,
} from "drizzle-orm/pg-core";

export const instruments = pgTable("instruments", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 50 }).notNull(),
  name: text("name").notNull(),
  instrumentKey: text("instrument_key").notNull().unique(),
  exchange: varchar("exchange", { length: 10 }).notNull(),
  isFno: boolean("is_fno").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const supportHistory = pgTable("support_history", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 50 }).notNull(),
  level: integer("level").notNull(),
  strikePrice: real("strike_price").notNull(),
  strength: real("strength").notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  putOi: bigint("put_oi", { mode: "number" }).notNull(),
  changeInPutOi: bigint("change_in_put_oi", { mode: "number" }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const resistanceHistory = pgTable("resistance_history", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 50 }).notNull(),
  level: integer("level").notNull(),
  strikePrice: real("strike_price").notNull(),
  strength: real("strength").notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  callOi: bigint("call_oi", { mode: "number" }).notNull(),
  changeInCallOi: bigint("change_in_call_oi", { mode: "number" }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const alertHistory = pgTable("alert_history", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 50 }).notNull(),
  alertType: varchar("alert_type", { length: 100 }).notNull(),
  message: text("message").notNull(),
  severity: varchar("severity", { length: 20 }).notNull(),
  data: jsonb("data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const oiHistory = pgTable("oi_history", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 50 }).notNull(),
  strikePrice: real("strike_price").notNull(),
  callOi: bigint("call_oi", { mode: "number" }).notNull(),
  putOi: bigint("put_oi", { mode: "number" }).notNull(),
  callChangeOi: bigint("call_change_oi", { mode: "number" }).notNull(),
  putChangeOi: bigint("put_change_oi", { mode: "number" }).notNull(),
  callLtp: real("call_ltp"),
  putLtp: real("put_ltp"),
  callVolume: bigint("call_volume", { mode: "number" }),
  putVolume: bigint("put_volume", { mode: "number" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userWatchlist = pgTable("user_watchlist", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 50 }).notNull().unique(),
  instrumentKey: text("instrument_key").notNull(),
  addedAt: timestamp("added_at").defaultNow().notNull(),
});

export const scoringConfig = pgTable("scoring_config", {
  id: serial("id").primaryKey(),
  configKey: varchar("config_key", { length: 100 }).notNull().unique(),
  configValue: jsonb("config_value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
