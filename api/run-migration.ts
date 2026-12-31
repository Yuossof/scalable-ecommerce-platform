import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from 'url'
import sql from "./src/config/db.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export async function migrate() {
    const folderPath = path.join(__dirname, '../migrations');

    const files = (await fs.readdir(folderPath))
        .filter((file) => path.extname(file).toLowerCase() === ".sql")
        .sort((a, b) => {
            const aNumber = Number.parseInt(a, 10)
            const bNumber = Number.parseInt(b, 10)

            if (Number.isNaN(aNumber) || Number.isNaN(bNumber)) {
                return a.localeCompare(b)
            }

            return aNumber - bNumber
        })

    await sql.begin(async (transaction) => {
        await transaction`SELECT pg_advisory_xact_lock(1947532106)`
        await transaction`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                name TEXT PRIMARY KEY,
                applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        `

        const appliedMigrations = await transaction`
            SELECT name FROM schema_migrations
        `
        const appliedNames = new Set(appliedMigrations.map(({ name }) => name))
        let pendingCount = 0

        for (const file of files) {
            if (appliedNames.has(file)) {
                continue
            }

            const filePath = path.join(folderPath, file)
            const data = await fs.readFile(filePath, "utf-8")

            await transaction.unsafe(data)
            await transaction`
                INSERT INTO schema_migrations (name) VALUES (${file})
            `
            console.log(`Executed: ${file}`)
            pendingCount++
        }

        if (pendingCount === 0) {
            console.log("No pending migrations.")
        }
    })
}

migrate()
    .then(() => {
        console.log("Migration completed successfully!");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Migration failed:", err);
        process.exit(1);
    });