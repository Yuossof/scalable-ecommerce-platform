import argparse
import json
import math
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


API_BASE_URL = os.environ.get(
    "API_BASE_URL", "https://api.bridge0.tech/api"
).rstrip("/")
REQUEST_TIMEOUT = 30


def request_json(
    opener: urllib.request.OpenerDirector,
    method: str,
    path: str,
    payload: dict[str, Any] | None = None,
) -> Any:
    body = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Accept": "application/json"}
    if body is not None:
        headers["Content-Type"] = "application/json"

    request = urllib.request.Request(
        f"{API_BASE_URL}/{path.lstrip('/')}",
        data=body,
        headers=headers,
        method=method,
    )
    try:
        with opener.open(request, timeout=REQUEST_TIMEOUT) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        details = error.read().decode("utf-8", errors="replace")
        raise RuntimeError(
            f"{method} {path} failed with HTTP {error.code}: {details}"
        ) from error
    except urllib.error.URLError as error:
        raise RuntimeError(f"{method} {path} failed: {error.reason}") from error


def load_products(source: str) -> list[dict[str, Any]]:
    parsed_source = urllib.parse.urlparse(source)
    if parsed_source.scheme in {"http", "https"}:
        opener = urllib.request.build_opener()
        request = urllib.request.Request(
            source, headers={"User-Agent": "Mozilla/5.0"}
        )
        try:
            with opener.open(request, timeout=REQUEST_TIMEOUT) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            raise RuntimeError(
                f"Could not download product data: HTTP {error.code}"
            ) from error
        except urllib.error.URLError as error:
            raise RuntimeError(
                f"Could not download product data: {error.reason}"
            ) from error
    else:
        with Path(source).open(encoding="utf-8") as file:
            payload = json.load(file)

    if isinstance(payload, dict):
        payload = payload.get("products")
    if not isinstance(payload, list) or not payload:
        raise ValueError("Input must be a non-empty array of product objects.")
    if not all(isinstance(product, dict) for product in payload):
        raise ValueError("Every item in the input array must be an object.")
    return payload


def category_slug(category: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", category.strip().lower()).strip("-")
    if not slug:
        raise ValueError(f"Cannot create a slug from category {category!r}.")
    return slug


def product_images(product: dict[str, Any]) -> list[str]:
    images = product.get("images", [])
    if not isinstance(images, list) or not all(
        isinstance(image, str) and image.strip() for image in images
    ):
        raise ValueError(
            f"Product {product.get('title', '<untitled>')!r} has invalid images."
        )
    return images


def product_category(product: dict[str, Any]) -> str:
    category = product.get("category")
    if not isinstance(category, str) or not category.strip():
        raise ValueError(
            f"Product {product.get('title', '<untitled>')!r} has no category."
        )
    return category.strip()


def category_image(product: dict[str, Any]) -> str:
    thumbnail = product.get("thumbnail")
    images = product_images(product)
    image = thumbnail if isinstance(thumbnail, str) and thumbnail.strip() else (
        images[0] if images else ""
    )
    if not image:
        raise ValueError(
            f"The first product in category {product_category(product)!r} "
            "must have a thumbnail or image."
        )
    return image


def response_data(result: Any, context: str) -> Any:
    if not isinstance(result, dict) or "data" not in result:
        raise RuntimeError(f"Unexpected API response while {context}.")
    return result["data"]


def create_categories(
    opener: urllib.request.OpenerDirector,
    products: list[dict[str, Any]],
) -> dict[str, str]:
    result = request_json(opener, "GET", "/categories")
    existing = response_data(result, "listing categories")
    if not isinstance(existing, list):
        raise RuntimeError("Unexpected category list from API.")

    categories = {
        category["slug"]: str(category["id"])
        for category in existing
        if isinstance(category, dict)
        and isinstance(category.get("slug"), str)
        and category.get("id") is not None
    }

    first_product_by_slug: dict[str, tuple[str, dict[str, Any]]] = {}
    for product in products:
        name = product_category(product)
        slug = category_slug(name)
        first_product_by_slug.setdefault(slug, (name, product))

    for slug, (name, product) in first_product_by_slug.items():
        if slug in categories:
            print(f"Using existing category {name!r}.")
            continue

        result = request_json(
            opener,
            "POST",
            "/categories",
            {
                "name": name,
                "slug": slug,
                "description": f"Products in the {name} category.",
                "image": category_image(product),
            },
        )
        category = response_data(result, f"creating category {name!r}")
        if not isinstance(category, dict) or category.get("id") is None:
            raise RuntimeError(f"API did not return an ID for category {name!r}.")
        categories[slug] = str(category["id"])
        print(f"Created category {name!r}.")

    return categories


def create_product(
    opener: urllib.request.OpenerDirector,
    product: dict[str, Any],
    categories: dict[str, str],
) -> tuple[str, str]:
    title = product.get("title")
    sku = product.get("sku")
    if not isinstance(title, str) or not title.strip():
        raise ValueError("A product is missing its title.")
    if not isinstance(sku, str) or not sku.strip():
        raise ValueError(f"Product {title!r} is missing its SKU code.")

    images = product_images(product)
    thumbnail = product.get("thumbnail")
    cover = images[0] if images else (
        thumbnail if isinstance(thumbnail, str) and thumbnail.strip() else ""
    )
    if not cover:
        raise ValueError(f"Product {title!r} has no image for its cover.")

    description = product.get("description", "")
    if not isinstance(description, str):
        raise ValueError(f"Product {title!r} has an invalid description.")

    try:
        price = float(product["price"])
    except (KeyError, TypeError, ValueError) as error:
        raise ValueError(f"Product {title!r} has an invalid price.") from error
    if not math.isfinite(price) or price < 0:
        raise ValueError(f"Product {title!r} has an invalid price.")

    quantity = product.get("stock")
    if isinstance(quantity, bool) or not isinstance(quantity, int) or quantity < 0:
        raise ValueError(f"Product {title!r} has an invalid stock quantity.")

    slug = category_slug(product_category(product))
    category_id = categories.get(slug)
    if category_id is None:
        raise RuntimeError(f"No category ID was created for {product_category(product)!r}.")

    result = request_json(
        opener,
        "POST",
        "/products",
        {
            "name": title.strip(),
            "description": description,
            "summary": description[:500],
            "category_id": category_id,
            "cover_url": cover,
            "images_urls": images,
        },
    )
    product_data = response_data(result, f"creating product {title!r}")
    if not isinstance(product_data, dict):
        raise RuntimeError(f"Unexpected API response while creating {title!r}.")
    created_product = product_data.get("product", product_data)
    if not isinstance(created_product, dict) or created_product.get("id") is None:
        raise RuntimeError(f"API did not return an ID for product {title!r}.")
    product_id = str(created_product["id"])

    request_json(
        opener,
        "POST",
        "/products/skus",
        {
            "product_id": product_id,
            "sku": sku.strip(),
            "price": price,
            "quantity": quantity,
            "attributes_ids": [],
            "cover_url": cover,
        },
    )
    return product_id, sku.strip()


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Create categories, products, and one SKU per input product."
    )
    parser.add_argument(
        "source",
        nargs="?",
        default="products.json",
        help="JSON file path or URL containing a product array (default: products.json)",
    )
    source = parser.parse_args().source
    products = load_products(source)

    opener = urllib.request.build_opener()
    categories = create_categories(opener, products)

    for index, product in enumerate(products, start=1):
        product_id, sku = create_product(opener, product, categories)
        print(f"[{index}/{len(products)}] Created product {product_id} with SKU {sku}.")

    print(f"Imported {len(products)} products from {source}.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, RuntimeError, ValueError) as error:
        print(f"Import failed: {error}", file=sys.stderr)
        raise SystemExit(1) from error
