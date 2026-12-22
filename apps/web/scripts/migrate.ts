import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "../lib/db";
migrate(db, { migrationsFolder: "./drizzle" })
  .finally(() => pool.end())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
