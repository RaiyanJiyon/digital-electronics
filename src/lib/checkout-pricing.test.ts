import { describe, expect, it } from "vitest";
import {
  buildCheckoutLineItems,
  CheckoutValidationError,
} from "./checkout-pricing";

const catalogProduct = {
  _id: { toString: () => "product-1" },
  productName: "Test laptop",
  price: 120.5,
  quantity: 8,
  images: ["https://i.ibb.co/example.png"],
  status: "accept",
};

describe("buildCheckoutLineItems", () => {
  it("uses catalog prices and adds the configured tax and shipping", () => {
    const lineItems = buildCheckoutLineItems(
      [{ productId: "product-1", quantity: 2 }],
      [catalogProduct]
    );

    expect(lineItems).toHaveLength(3);
    expect(lineItems[0]).toMatchObject({
      price_data: { unit_amount: 12050, product_data: { name: "Test laptop" } },
      quantity: 2,
    });
    expect(lineItems[1]).toMatchObject({
      price_data: { unit_amount: 2410, product_data: { name: "Sales tax (10%)" } },
    });
    expect(lineItems[2]).toMatchObject({
      price_data: { unit_amount: 1500, product_data: { name: "Shipping" } },
    });
  });

  it("combines repeated product IDs before validating stock", () => {
    expect(() =>
      buildCheckoutLineItems(
        [
          { productId: "product-1", quantity: 5 },
          { productId: "product-1", quantity: 4 },
        ],
        [catalogProduct]
      )
    ).toThrow(CheckoutValidationError);
  });

  it("rejects unpublished, missing, and out-of-stock products", () => {
    expect(() =>
      buildCheckoutLineItems(
        [{ productId: "product-1", quantity: 1 }],
        [{ ...catalogProduct, status: "pending" }]
      )
    ).toThrow(CheckoutValidationError);

    expect(() =>
      buildCheckoutLineItems(
        [{ productId: "product-2", quantity: 1 }],
        [catalogProduct]
      )
    ).toThrow(CheckoutValidationError);
  });
});
