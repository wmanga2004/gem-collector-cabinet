import { createServerFn } from "@tanstack/react-start";
import { formatPrice, getProduct } from "./gem-catalog";
import { formatInquirySms, inquirySchema } from "./inquiry";
import { deliverInquiry, type InquiryDelivery } from "./inquiry-delivery.server";

export const sendInquiry = createServerFn({ method: "POST" })
  .validator(inquirySchema)
  .handler(async ({ data }): Promise<InquiryDelivery> => {
    if (data.website !== "") return { delivered: true, channels: [] };
    const product = getProduct(data.productId);
    if (!product) throw new Error("That piece is no longer in the catalog.");
    const { website: _honeypot, ...inquiry } = data;
    return deliverInquiry(
      { subject: `Inquiry: ${product.name} from ${data.name}`, body: formatInquirySms(product, data) },
      { ...inquiry, piece: product.name, price: formatPrice(product.price) },
    );
  });
