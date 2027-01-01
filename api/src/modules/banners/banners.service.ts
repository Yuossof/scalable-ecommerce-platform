import { BaseError } from "../../common/errors/base.error.js";
import { S3StorageService } from "../../services/s3/s3.service.js";
import { BannersRepository } from "./banners.repository.js";
import type { CreateBannerDTO, UpdateBannerDTO } from "./banners.types.js";

function parseDisplayOrder(
  value: number | string | null | undefined
): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed)) {
    throw new BaseError(
      "InvalidBanner",
      400,
      true,
      "display_order must be an integer"
    );
  }
  return parsed;
}

export class BannersService {
  private repository: BannersRepository;
  private s3StorageService: S3StorageService;

  constructor(
    repository: BannersRepository,
    s3StorageService: S3StorageService
  ) {
    this.repository = repository;
    this.s3StorageService = s3StorageService;
  }

  async listAll() {
    return this.repository.findAll();
  }

  async getById(id: string) {
    const banner = await this.repository.findById(id);
    if (!banner) {
      throw new BaseError("BannerNotFound", 404, true, "Banner not found");
    }
    return banner;
  }

  async create(data: CreateBannerDTO, image?: Express.Multer.File) {
    const providedImage = data?.image?.trim();
    if (!image && !providedImage) {
      throw new BaseError(
        "BannerImageRequired",
        400,
        true,
        "A banner image is required"
      );
    }

    const displayOrder = parseDisplayOrder(data?.display_order) ?? null;

    const imageUrl = image
      ? await this.s3StorageService.uploadImage(image, "banners")
      : (providedImage as string);

    return this.repository.create(imageUrl, displayOrder);
  }

  async update(
    id: string,
    data: UpdateBannerDTO,
    image?: Express.Multer.File
  ) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new BaseError("BannerNotFound", 404, true, "Banner not found");
    }

    const displayOrder = parseDisplayOrder(data?.display_order);
    const providedImage = data?.image?.trim();

    const imageUrl = image
      ? await this.s3StorageService.uploadImage(image, "banners")
      : providedImage || undefined;

    const updated = await this.repository.update(id, imageUrl, displayOrder);
    if (!updated) {
      throw new BaseError("BannerNotFound", 404, true, "Banner not found");
    }

    return updated;
  }

  async delete(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new BaseError("BannerNotFound", 404, true, "Banner not found");
    }

    await this.repository.delete(id);
    return { id };
  }
}
