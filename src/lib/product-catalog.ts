import type { QueryFilter } from "mongoose";
import { connectToDB } from "@/lib/connectDB";
import { Product } from "@/models/product.model";
import type { IProduct } from "@/models/product.model";
import type { Product as ProductView } from "@/app/types/types";

export interface ProductPageData {
  products: ProductView[];
  total: number;
  limit: number;
  page: number;
  brands: string[];
}

function getNumberParam(
  params: URLSearchParams,
  name: string,
  minimum: number,
  maximum = Number.POSITIVE_INFINITY
) {
  const raw = params.get(name);
  if (raw === null || raw === "") return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value >= minimum && value <= maximum
    ? value
    : undefined;
}

export async function getProductPageData(
  params: URLSearchParams,
  includeUnpublished = false
): Promise<ProductPageData> {
  const requestedPage = Math.min(
    1_000_000,
    getNumberParam(params, "page", 1) ?? 1
  );
  const requestedLimit = getNumberParam(params, "limit", 1) ?? 12;
  const page = Math.floor(requestedPage);
  const limit = Math.min(60, Math.floor(requestedLimit));
  const skip = (page - 1) * limit;
  const query: QueryFilter<IProduct> = {};

  const minPrice = getNumberParam(params, "minPrice", 0);
  const maxPrice = getNumberParam(params, "maxPrice", 0);
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {
      ...(minPrice !== undefined ? { $gte: minPrice } : {}),
      ...(maxPrice !== undefined ? { $lte: maxPrice } : {}),
    };
  }

  const rating = getNumberParam(params, "rating", 0, 5);
  if (rating !== undefined) query.rating = { $gte: rating };

  const availability = params.get("availability");
  if (availability) query.availability = availability;

  const manufacturer = params.get("manufacturer") ?? params.get("brand");
  if (manufacturer) query.manufacturer = manufacturer;

  const category = params.get("category");
  if (category && category !== "All Categories") {
    const lettersOnly = category
      .replace(/-/g, " ")
      .replace(/[^a-zA-Z0-9]/g, "");
    if (lettersOnly) {
      const pattern = lettersOnly.split("").join("[^a-zA-Z0-9]*");
      query.category = { $regex: pattern, $options: "i" };
    }
  }

  const search = params.get("search")?.trim().slice(0, 100);
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { productName: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { category: { $regex: safeSearch, $options: "i" } },
    ];
  }

  const sortBy = params.get("sortBy");
  const sort: Record<string, 1 | -1> =
    sortBy === "price_low"
      ? { price: 1 as const }
      : sortBy === "price_high"
        ? { price: -1 as const }
        : sortBy === "rating"
          ? { rating: -1 as const }
          : { createdAt: -1 as const };

  if (!includeUnpublished) query.status = "accept";

  await connectToDB();
  const [total, rows, brands] = await Promise.all([
    Product.countDocuments(query),
    Product.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Product.distinct("manufacturer", includeUnpublished ? {} : { status: "accept" }),
  ]);

  const products: ProductView[] = rows.map((product) => ({
    _id: product._id.toString(),
    productName: product.productName,
    category: product.category,
    price: product.price,
    availability: product.availability,
    rating: product.rating,
    description: product.description,
    quantity: product.quantity,
    details: product.details,
    color: product.color,
    size: product.size,
    manufacturer: product.manufacturer,
    productTypes: product.productTypes,
    // Product records can contain whitespace from manually entered URLs.
    // Next/Image rejects a URL with trailing spaces, so clean URLs at the API
    // boundary for both the storefront and admin product list.
    images: product.images.map((image) => image.trim()).filter(Boolean),
    email: product.email,
    phoneNumber: product.phoneNumber,
    address: product.address,
    status: product.status,
  }));

  return {
    products,
    total,
    limit,
    page,
    brands: brands.filter((brand): brand is string => typeof brand === "string"),
  };
}
