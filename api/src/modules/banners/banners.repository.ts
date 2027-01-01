import sql from "../../config/db.js";
import type { Banner } from "./banners.types.js";

export class BannersRepository {
  async findAll(): Promise<Banner[]> {
    const banners = await sql<Banner[]>`
      SELECT id, image, link, display_order, created_at
      FROM banners
      ORDER BY display_order ASC NULLS LAST, created_at DESC
    `;
    return banners;
  }

  async findById(id: string): Promise<Banner | undefined> {
    const [banner] = await sql<Banner[]>`
      SELECT id, image, link, display_order, created_at
      FROM banners
      WHERE id = ${id}
      LIMIT 1
    `;
    return banner;
  }

  async create(
    imageUrl: string,
    displayOrder: number | null,
    link: string | null
  ): Promise<Banner> {
    const [banner] = await sql<Banner[]>`
      INSERT INTO banners (image, display_order, link, created_at)
      VALUES (${imageUrl}, ${displayOrder}, ${link}, CURRENT_TIMESTAMP)
      RETURNING id, image, link, display_order, created_at
    `;
    return banner;
  }

  async update(
    id: string,
    imageUrl?: string,
    displayOrder?: number | null,
    link?: string | null
  ): Promise<Banner | undefined> {
    const shouldUpdateImage = imageUrl !== undefined;
    const shouldUpdateOrder = displayOrder !== undefined;
    const shouldUpdateLink = link !== undefined;

    const [banner] = await sql<Banner[]>`
      UPDATE banners
      SET image = CASE WHEN ${shouldUpdateImage} THEN ${imageUrl ?? ""} ELSE image END,
          display_order = CASE WHEN ${shouldUpdateOrder} THEN ${displayOrder ?? null} ELSE display_order END,
          link = CASE WHEN ${shouldUpdateLink} THEN ${link ?? null} ELSE link END
      WHERE id = ${id}
      RETURNING id, image, link, display_order, created_at
    `;
    return banner;
  }

  async delete(id: string): Promise<{ id: string } | undefined> {
    const [deleted] = await sql<{ id: string }[]>`
      DELETE FROM banners
      WHERE id = ${id}
      RETURNING id
    `;
    return deleted;
  }
}
