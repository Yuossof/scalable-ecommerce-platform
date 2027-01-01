import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BaseError } from "../../common/errors/base.error.js";
import { BannersService } from "./banners.service.js";

const mockFile = {
  originalname: "hero-banner.png",
  mimetype: "image/png",
  buffer: Buffer.from("fake-banner"),
} as Express.Multer.File;

describe("BannersService", () => {
  it("uploads banner image to S3 under banners folder on create", async () => {
    const uploadCalls: Array<{ file: Express.Multer.File; folder?: string }> = [];
    let createdPayload:
      | { imageUrl: string; displayOrder: number | null; link: string | null }
      | undefined;

    const repository = {
      create: async (
        imageUrl: string,
        displayOrder: number | null,
        link: string | null
      ) => {
        createdPayload = { imageUrl, displayOrder, link };
        return {
          id: "banner-1",
          image: imageUrl,
          link,
          display_order: displayOrder,
          created_at: "2027-01-01T00:00:00.000Z",
        };
      },
    };
    const storage = {
      uploadImage: async (file: Express.Multer.File, folder?: string) => {
        uploadCalls.push({ file, folder });
        return "https://cdn.example.com/banners/uuid-1";
      },
    };

    const service = new BannersService(repository as never, storage as never);
    const result = await service.create(
      { display_order: "2", link: " https://shop.example.com/sale " },
      mockFile
    );

    assert.equal(uploadCalls.length, 1);
    assert.equal(uploadCalls[0]?.folder, "banners");
    assert.deepEqual(createdPayload, {
      imageUrl: "https://cdn.example.com/banners/uuid-1",
      displayOrder: 2,
      link: "https://shop.example.com/sale",
    });
    assert.equal(result.image, "https://cdn.example.com/banners/uuid-1");
    assert.equal(result.display_order, 2);
    assert.equal(result.link, "https://shop.example.com/sale");
  });

  it("creates a banner with an image URL when no file is uploaded", async () => {
    let uploadCalled = false;
    const repository = {
      create: async (
        imageUrl: string,
        displayOrder: number | null,
        link: string | null
      ) => ({
        id: "banner-2",
        image: imageUrl,
        link,
        display_order: displayOrder,
        created_at: "2027-01-01T00:00:00.000Z",
      }),
    };
    const storage = {
      uploadImage: async () => {
        uploadCalled = true;
        return "https://cdn.example.com/banners/unused";
      },
    };

    const service = new BannersService(repository as never, storage as never);
    const result = await service.create({
      image: "https://cdn.example.com/banners/direct.png",
      link: "/collections/sale",
    });

    assert.equal(uploadCalled, false);
    assert.equal(result.image, "https://cdn.example.com/banners/direct.png");
    assert.equal(result.display_order, null);
    assert.equal(result.link, "/collections/sale");
  });

  it("rejects create without an image file or image URL", async () => {
    const service = new BannersService({} as never, {} as never);

    await assert.rejects(
      service.create({ display_order: 1 }),
      (error: BaseError) =>
        error.name === "BannerImageRequired" && error.statusCode === 400
    );
  });

  it("rejects non-integer display_order without uploading", async () => {
    let uploadCalled = false;
    const service = new BannersService({} as never, {
      uploadImage: async () => {
        uploadCalled = true;
        return "";
      },
    } as never);

    await assert.rejects(
      service.create({ display_order: "abc" }, mockFile),
      (error: BaseError) =>
        error.name === "InvalidBanner" && error.statusCode === 400
    );
    assert.equal(uploadCalled, false);
  });

  it("rejects unsafe banner links", async () => {
    const service = new BannersService({} as never, {} as never);

    await assert.rejects(
      service.create(
        {
          link: "javascript:alert(1)",
          image: "https://cdn.example.com/banners/valid.png",
        }
      ),
      (error: BaseError) =>
        error.name === "InvalidBanner" && error.statusCode === 400
    );
  });

  it("updates banner image, display_order, and link", async () => {
    let updateArgs:
      | {
          id: string;
          imageUrl?: string;
          displayOrder?: number | null;
          link?: string | null;
        }
      | undefined;

    const repository = {
      findById: async (id: string) => ({
        id,
        image: "https://cdn.example.com/banners/old.png",
        display_order: 1,
      }),
      update: async (
        id: string,
        imageUrl?: string,
        displayOrder?: number | null,
        link?: string | null
      ) => {
        updateArgs = { id, imageUrl, displayOrder, link };
        return {
          id,
          image: imageUrl ?? "https://cdn.example.com/banners/old.png",
          link: link === undefined ? "/old" : link,
          display_order: displayOrder ?? 1,
        };
      },
    };
    const storage = {
      uploadImage: async (_file: Express.Multer.File, folder?: string) =>
        `https://cdn.example.com/${folder}/new.png`,
    };

    const service = new BannersService(repository as never, storage as never);
    const result = await service.update(
      "banner-1",
      { display_order: 5, link: "https://shop.example.com/new-sale" },
      mockFile
    );

    assert.deepEqual(updateArgs, {
      id: "banner-1",
      imageUrl: "https://cdn.example.com/banners/new.png",
      displayOrder: 5,
      link: "https://shop.example.com/new-sale",
    });
    assert.equal(result.display_order, 5);
    assert.equal(result.link, "https://shop.example.com/new-sale");
  });

  it("throws BannerNotFound on getById, update, and delete when missing", async () => {
    const repository = {
      findById: async () => undefined,
    };
    const service = new BannersService(repository as never, {} as never);

    await assert.rejects(
      service.getById("missing"),
      (error: BaseError) =>
        error.name === "BannerNotFound" && error.statusCode === 404
    );
    await assert.rejects(
      service.update("missing", { display_order: 1 }),
      (error: BaseError) =>
        error.name === "BannerNotFound" && error.statusCode === 404
    );
    await assert.rejects(
      service.delete("missing"),
      (error: BaseError) =>
        error.name === "BannerNotFound" && error.statusCode === 404
    );
  });
});
