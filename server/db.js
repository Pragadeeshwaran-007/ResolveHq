import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const { DB_HOST = 'localhost', DB_USER = 'desk', DB_PASSWORD, DB_NAME = 'desk' } = process.env;
const db = mysql.createPool({ host: DB_HOST, user: DB_USER, password: DB_PASSWORD, database: DB_NAME, decimalNumbers: true, allowPublicKeyRetrieval: true });
export const run = async (s, ...p) => (await db.execute(s, p))[0];
export const all = run;
export const get = async (s, ...p) => (await run(s, ...p))[0];
export const now = () => new Date().toISOString();

for (const statement of `
CREATE TABLE IF NOT EXISTS teams(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(190) UNIQUE);
CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(190), email VARCHAR(190) UNIQUE, password TEXT,
  active TINYINT NOT NULL DEFAULT 1, role TEXT CHECK(role IN ('requester','agent','lead','admin')), team_id INT);
CREATE TABLE IF NOT EXISTS categories(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(190) UNIQUE, team_id INT);
CREATE TABLE IF NOT EXISTS tickets(id INT AUTO_INCREMENT PRIMARY KEY, subject TEXT, description TEXT, category_id INT, priority TEXT,
  status VARCHAR(20) DEFAULT 'Open', requester_id INT, team_id INT, assignee_id INT, due_at VARCHAR(30),
  created_at VARCHAR(30), resolved_at VARCHAR(30), rating INT);
CREATE TABLE IF NOT EXISTS comments(id INT AUTO_INCREMENT PRIMARY KEY, ticket_id INT, user_id INT, body TEXT, created_at VARCHAR(30));
CREATE TABLE IF NOT EXISTS history(id INT AUTO_INCREMENT PRIMARY KEY, ticket_id INT, user_id INT, action TEXT, created_at VARCHAR(30));
CREATE TABLE IF NOT EXISTS attachments(id INT AUTO_INCREMENT PRIMARY KEY, ticket_id INT, filename TEXT, mime TEXT, data MEDIUMBLOB);
CREATE TABLE IF NOT EXISTS articles(id INT AUTO_INCREMENT PRIMARY KEY, title TEXT, body TEXT, created_at VARCHAR(30));`.split(';').filter(s => s.trim())) await db.query(statement);

if (!await get('SELECT 1 FROM users')) {
  await run("INSERT INTO teams(id,name) VALUES (1,'IT'),(2,'Billing')");
  await run("INSERT INTO categories(name,team_id) VALUES ('Hardware',1),('Software',1),('Payments',2)");
  const hash = bcrypt.hashSync('demo123', 10);
  for (const [role, team] of [['requester', null], ['agent', 1], ['lead', 1], ['admin', null]])
    await run('INSERT INTO users(name,email,password,role,team_id) VALUES (?,?,?,?,?)', `Demo ${role}`, `${role}@demo.com`, hash, role, team);
}
