-- Role-based access control (RBAC) schema upgrade for users.
-- Every statement is re-runnable so `run-migration.ts` can execute safely.

CREATE TABLE IF NOT EXISTS roles (
    name VARCHAR(30) PRIMARY KEY,
    label VARCHAR(60) NOT NULL,
    description TEXT,
    permissions TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO roles (name, label, description, permissions)
VALUES
    (
        'user',
        'Customer',
        'Standard storefront shopper with access to orders, cart, addresses, and favorites.',
        ARRAY['shop:read', 'orders:own', 'cart:own', 'addresses:own', 'favorites:own']
    ),
    (
        'admin',
        'Administrator',
        'Store administrator able to manage products, categories, orders, coupons, and users.',
        ARRAY['admin:access', 'products:manage', 'categories:manage', 'orders:manage', 'coupons:manage', 'users:manage']
    ),
    (
        'super_admin',
        'Super Administrator',
        'Full platform administrator with unrestricted access including admin role governance.',
        ARRAY['*', 'admins:manage', 'roles:manage']
    )
ON CONFLICT (name) DO UPDATE
SET label = EXCLUDED.label,
    description = EXCLUDED.description,
    permissions = EXCLUDED.permissions;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(30) NOT NULL DEFAULT 'user';

ALTER TABLE users
    ALTER COLUMN role TYPE VARCHAR(30);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- Normalize any unexpected legacy values before enforcing constraints.
UPDATE users
SET role = 'user'
WHERE role IS NULL OR role NOT IN ('user', 'admin', 'super_admin');

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'users_role_check'
    ) THEN
        ALTER TABLE users DROP CONSTRAINT users_role_check;
    END IF;

    ALTER TABLE users
        ADD CONSTRAINT users_role_check CHECK (role IN ('user', 'admin', 'super_admin'));
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'users_role_fkey'
    ) THEN
        ALTER TABLE users
            ADD CONSTRAINT users_role_fkey
            FOREIGN KEY (role) REFERENCES roles(name) ON UPDATE CASCADE ON DELETE RESTRICT;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS users_role_idx ON users (role) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS users_active_idx ON users (is_active) WHERE deleted_at IS NULL;
