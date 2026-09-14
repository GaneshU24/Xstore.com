export const PRODUCT_PLACEHOLDER =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"%3E%3Crect width="640" height="480" fill="%231d2528"/%3E%3Cpath d="M160 360l110-130 80 90 65-70 125 110H160z" fill="%23d7e86a" opacity=".7"/%3E%3Ccircle cx="430" cy="155" r="42" fill="%23f2c46d" opacity=".8"/%3E%3Ctext x="320" y="425" text-anchor="middle" fill="white" font-family="sans-serif" font-size="28"%3EXstore product%3C/text%3E%3C/svg%3E';

export function getProductImage(product) {
  const candidates = [
    ...(Array.isArray(product?.images) ? product.images : []),
    product?.image,
    product?.imageUrl,
    product?.thumbnail,
  ];

  const image = candidates.find((candidate) => {
    if (typeof candidate === 'string') return candidate.trim().length > 0;
    return candidate && typeof candidate.url === 'string' && candidate.url.trim().length > 0;
  });

  return typeof image === 'string' ? image : image?.url || PRODUCT_PLACEHOLDER;
}

export function normalizeProduct(product) {
  if (!product || typeof product !== 'object') return null;
  const image = getProductImage(product);
  const id = product._id ?? product.id;
  const price = Number(product.price ?? product.discountPrice ?? 0);
  const mrp = Number(product.mrp ?? product.originalPrice ?? price);

  return {
    ...product,
    _id: id,
    id,
    title: product.title || product.name || 'Product',
    name: product.name || product.title || 'Product',
    price,
    mrp,
    images: [image],
    image,
    stock: Number(product.stock ?? product.inventory ?? 10),
    discountPct: Number(product.discountPct ?? product.discountPercentage ?? (mrp ? ((mrp - price) / mrp) * 100 : 0)),
    reviewsCount: Number(product.reviewsCount ?? product.numReviews ?? 0),
    status: product.status || 'published',
  };
}

export function normalizeProducts(payload) {
  const raw = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.products)
        ? payload.products
        : [];
  return raw.map(normalizeProduct).filter(Boolean);
}
