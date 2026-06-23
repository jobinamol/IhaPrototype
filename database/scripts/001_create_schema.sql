-- IHA Call Center - PostgreSQL Schema
-- Run: psql -U postgres -f 001_create_schema.sql

CREATE DATABASE iha_callcenter;
\c iha_callcenter;

CREATE TABLE IF NOT EXISTS "Roles" (
    "Id" SERIAL PRIMARY KEY,
    "Name" VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS "Users" (
    "Id" SERIAL PRIMARY KEY,
    "Username" VARCHAR(100) NOT NULL UNIQUE,
    "PasswordHash" TEXT NOT NULL,
    "FullName" VARCHAR(200) NOT NULL,
    "Email" VARCHAR(200) NOT NULL,
    "RoleId" INT NOT NULL REFERENCES "Roles"("Id"),
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Customers" (
    "Id" SERIAL PRIMARY KEY,
    "Name" VARCHAR(200) NOT NULL,
    "Phone" VARCHAR(20) NOT NULL UNIQUE,
    "Email" VARCHAR(200) NOT NULL,
    "Language" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "Orders" (
    "Id" SERIAL PRIMARY KEY,
    "OrderNumber" VARCHAR(50) NOT NULL UNIQUE,
    "CustomerId" INT NOT NULL REFERENCES "Customers"("Id"),
    "Status" VARCHAR(50) NOT NULL,
    "OrderDate" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "OrderItems" (
    "Id" SERIAL PRIMARY KEY,
    "OrderId" INT NOT NULL REFERENCES "Orders"("Id") ON DELETE CASCADE,
    "ProductName" VARCHAR(200) NOT NULL,
    "Status" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "CallLogs" (
    "Id" SERIAL PRIMARY KEY,
    "CustomerId" INT NOT NULL REFERENCES "Customers"("Id"),
    "AgentId" INT NULL REFERENCES "Users"("Id"),
    "CallTime" TIMESTAMP NOT NULL,
    "DurationSeconds" INT NOT NULL DEFAULT 0,
    "Intent" VARCHAR(200) NOT NULL,
    "Outcome" VARCHAR(50) NOT NULL,
    "AgentNotes" TEXT NULL
);

CREATE TABLE IF NOT EXISTS "AgentNotes" (
    "Id" SERIAL PRIMARY KEY,
    "CustomerId" INT NOT NULL REFERENCES "Customers"("Id"),
    "AgentId" INT NOT NULL REFERENCES "Users"("Id"),
    "Note" TEXT NOT NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "SystemSettings" (
    "Id" SERIAL PRIMARY KEY,
    "Category" VARCHAR(100) NOT NULL,
    "Key" VARCHAR(100) NOT NULL,
    "Value" TEXT NOT NULL,
    UNIQUE ("Category", "Key")
);

CREATE TABLE IF NOT EXISTS "ActiveCalls" (
    "Id" SERIAL PRIMARY KEY,
    "CustomerId" INT NOT NULL REFERENCES "Customers"("Id"),
    "Phone" VARCHAR(20) NOT NULL,
    "Intent" VARCHAR(200) NOT NULL,
    "Status" VARCHAR(50) NOT NULL DEFAULT 'Waiting',
    "AiSummary" TEXT NULL,
    "CustomerQuestion" TEXT NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calllogs_calltime ON "CallLogs"("CallTime");
CREATE INDEX IF NOT EXISTS idx_customers_phone ON "Customers"("Phone");
