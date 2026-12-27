import type Stripe from "stripe";

export interface CheckoutItemRequest {
  productId: string;
  quantity: number;
}

export interface CheckoutCatalogProduct {
  _id: { toString(): string };
  productName: string;
  price: number;
  quantity: number;
  images: string[];
  status: string;
}

export class CheckoutValidationError extends Error {}

export function buildCheckoutLineItems(
  requestedItems: CheckoutItemRequest[],
  products: CheckoutCatalogProduct[]
): Stripe.Checkout.SessionCreateParams.LineItem[] {
  const quantityByProduct = new Map<string, number>();
  for (const item of requestedItems) {
    quantityByProduct.set(
      item.productId,
      (quantityByProduct.get(item.productId) ?? 0) + item.quantity
    );
  }

  const productsById = new Map(
    products.map((product) => [product._id.toString(), product])
  );
  if (productsById.size !== quantityByProduct.size) {
    throw new CheckoutValidationError("One or more products are unavailable");
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  let subtotalCents = 0;

  for (const [productId, quantity] of quantityByProduct) {
    const product = productsById.get(productId);
    if (
      !product ||
      product.status !== "accept" ||
      !Number.isInteger(product.quantity) ||
      product.quantity < quantity ||
      !Number.isFinite(product.price)
    ) {
      throw new CheckoutValidationError(
        "A product has an invalid price or insufficient stock"
      );
    }

    const unitAmount = Math.round(product.price * 100);
    if (unitAmount < 1) {
      throw new CheckoutValidationError("A product has an invalid price");
    }

    subtotalCents += unitAmount * quantity;
    const image = product.images[0];
    let validImage: string | undefined;
    if (image) {
      try {
        const parsedImage = new URL(image);
        if (parsedImage.protocol === "https:") validImage = parsedImage.toString();
      } catch {
        validImage = undefined;
      }
    }

    lineItems.push({
      price_data: {
        currency: "usd",
        product_data: {
          name: product.productName,
          ...(validImage ? { images: [validImage] } : {}),
        },
        unit_amount: unitAmount,
      },
      quantity,
    });
  }

  const taxCents = Math.round(subtotalCents * 0.1);
  if (taxCents > 0) {
    lineItems.push({
      price_data: {
        currency: "usd",
        product_data: { name: "Sales tax (10%)" },
        unit_amount: taxCents,
      },
      quantity: 1,
    });
  }

  lineItems.push({
    price_data: {
      currency: "usd",
      product_data: { name: "Shipping" },
      unit_amount: 1500,
    },
    quantity: 1,
  });

  return lineItems;
}
