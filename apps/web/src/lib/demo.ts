import { Product } from "../types";

/**
 * Showcase catalog used only when the API is unreachable or returns nothing,
 * so the storefront still renders in design/preview environments.
 */
const img = (id: string, w = 900) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

export const IMAGES = {
  hero: img("photo-1509631179647-0177331693ae", 2000),
  women: img("photo-1483985988355-763728e1935b", 1200),
  men: img("photo-1617137968427-85924c800a22", 1200),
  accessories: img("photo-1490481651871-ab68de25d43d", 1200),
  manifesto: img("photo-1441986300917-64674bd600d8", 1600),
  lookbook: [
    img("photo-1469334031218-e382a71b716b", 1000),
    img("photo-1539109136881-3be0616acf4b", 1000),
    img("photo-1496747611176-843222e1e57c", 1000),
    img("photo-1485968579580-b6d095142e6e", 1000),
    img("photo-1487222477894-8943e31ef7b2", 1000),
  ],
};

const make = (
  n: number,
  name: string,
  category: string,
  price: number,
  images: string[],
  compareAt?: number
): Product => {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return {
    id: `demo-${n}`,
    name,
    slug,
    shortDescription: "Cut from responsibly sourced natural fibres and finished by hand in our atelier.",
    description:
      "A quiet essential designed to be worn for years. Relaxed through the body with a softly structured shoulder, finished with tonal horn buttons and French seams throughout.",
    basePrice: String(price),
    compareAtPrice: compareAt ? String(compareAt) : null,
    isActive: true,
    isFeatured: true,
    brand: { id: "refined-elegance", name: "Refined Elegance", slug: "refined-elegance" },
    category: { id: category.toLowerCase(), name: category, slug: category.toLowerCase() },
    images: images.map((id, i) => ({ id: `${n}-${i}`, url: img(id), alt: name, isPrimary: i === 0, sortOrder: i })),
    variants: ["XS", "S", "M", "L"].map((size, i) => ({
      id: `demo-${n}-${size}`,
      sku: `RFE-${String(n).padStart(3, "0")}-${size}`,
      price: String(price),
      size: { id: size, name: size },
      color: i % 2 ? { id: "sand", name: "Sand", code: "#D8CBB3" } : { id: "ink", name: "Ink", code: "#2B2B2B" },
      isActive: true,
    })),
  };
};

export const DEMO_PRODUCTS: Product[] = [
  make(1, "Linen Wrap Dress", "Women", 285, ["photo-1496747611176-843222e1e57c", "photo-1485968579580-b6d095142e6e"]),
  make(2, "Tailored Wool Overcoat", "Men", 640, ["photo-1520975954732-35dd22299614", "photo-1617137968427-85924c800a22"], 780),
  make(3, "Silk Column Slip", "Women", 340, ["photo-1539109136881-3be0616acf4b", "photo-1469334031218-e382a71b716b"]),
  make(4, "Heavyweight Cotton Tee", "Men", 75, ["photo-1521572163474-6864f9cf17ab", "photo-1503342217505-b0a15ec3261c"]),
  make(5, "Cropped Leather Jacket", "Women", 890, ["photo-1551028719-00167b16eac5", "photo-1591047139829-d91aecb6caea"], 1050),
  make(6, "Double-Pleat Trouser", "Women", 260, ["photo-1594633312681-425c7b97ccd1", "photo-1487222477894-8943e31ef7b2"]),
  make(7, "Cashmere Crew Knit", "Men", 395, ["photo-1434389677669-e08b4cac3105", "photo-1523381210434-271e8be1f52b"]),
  make(8, "Draped Midi Skirt", "Women", 230, ["photo-1509631179647-0177331693ae", "photo-1483985988355-763728e1935b"]),
];

export const findDemoProduct = (slug?: string) => DEMO_PRODUCTS.find((p) => p.slug === slug);
