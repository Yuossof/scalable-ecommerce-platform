import sql from "../../config/db.js";
import { CreateUserDTO, IUser, PublicUser } from "./auth.types.js";

export class AuthRepository {
    async findByEmail(email: string): Promise<(IUser & { id: string; password: string }) | undefined> {
        const [existingUser] = await sql<(IUser & { id: string; password: string })[]>`
          SELECT id, name, email, password, role, is_verified, is_active, created_at
          FROM users
          WHERE email = ${email} AND deleted_at IS NULL
          LIMIT 1
        `;

        return existingUser
    }

    async findByID(userId: string): Promise<IUser | undefined> {
        const [existingUser] = await sql<IUser[]>`
          SELECT id, name, email, password, role, is_verified, is_active, created_at, updated_at
          FROM users
          WHERE id = ${userId} AND deleted_at IS NULL
          LIMIT 1
        `;

        return existingUser
    }

    async findPublicById(userId: string): Promise<PublicUser | undefined> {
        const [user] = await sql<PublicUser[]>`
          SELECT id, name, email, role, is_verified, is_active, created_at, updated_at
          FROM users
          WHERE id = ${userId} AND deleted_at IS NULL
          LIMIT 1
        `;

        return user
    }

    async createUser(data: CreateUserDTO, hashedPassword: string) {
        const [newUser] = await sql<IUser[]>`
            INSERT INTO users (name, email, password, role)
             VALUES (${data.name}, ${data.email}, ${hashedPassword}, 'user')
             RETURNING id, name, email, role, is_verified, is_active, created_at
        `;

        return newUser
    }

    async verifyUser(userId: string) {
        await sql`
          UPDATE users
          SET is_verified = TRUE, updated_at = CURRENT_TIMESTAMP
          WHERE id = ${userId} AND deleted_at IS NULL
        `
    }
}
