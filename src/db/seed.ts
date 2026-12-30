import { eq } from "drizzle-orm";
import { database } from "./index";
import { categories, products } from "./schema";

const categorySeeds = [
  { name: "Áudio", slug: "audio", description: "Auscultadores, colunas e acessórios de áudio." },
  { name: "Tecnologia", slug: "tecnologia", description: "Dispositivos e tecnologia para o dia a dia." },
  { name: "Acessórios", slug: "acessorios", description: "Acessórios para trabalho, estudo e viagem." },
];

const productSeeds = [
  {
    name: "Auriculares Studio Pro",
    slug: "auriculares-studio-pro",
    sku: "K-AUD-001",
    categorySlug: "audio",
    description: "Som imersivo para música, chamadas e concentração.",
    priceAoa: 48900,
    compareAtPriceAoa: 59900,
    stock: 20,
    featured: true,
  },
  {
    name: "Smartwatch Active",
    slug: "smartwatch-active",
    sku: "K-TEC-001",
    categorySlug: "tecnologia",
    description: "O teu dia, actividade e notificações num só lugar.",
    priceAoa: 72500,
    stock: 12,
    featured: true,
  },
  {
    name: "Mochila Urban",
    slug: "mochila-urban",
    sku: "K-ACE-001",
    categorySlug: "acessorios",
    description: "Design funcional para trabalho, estudo e viagens.",
    priceAoa: 31500,
    stock: 18,
    featured: false,
  },
  {
    name: "Coluna Bluetooth Mini",
    slug: "coluna-bluetooth-mini",
    sku: "K-AUD-002",
    categorySlug: "audio",
    description: "Som portátil para acompanhar todos os momentos.",
    priceAoa: 26900,
    compareAtPriceAoa: 32900,
    stock: 25,
    featured: false,
  },
];

async function seed() {
  await database.insert(categories).values(categorySeeds).onConflictDoNothing();

  const savedCategories = await database.select().from(categories);
  const categoryIds = new Map(savedCategories.map((category) => [category.slug, category.id]));

  for (const product of productSeeds) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) throw new Error(`Category not found: ${product.categorySlug}`);

    await database
      .insert(products)
      .values({
        categoryId,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        description: product.description,
        priceAoa: product.priceAoa,
        compareAtPriceAoa: product.compareAtPriceAoa,
        stock: product.stock,
        featured: product.featured,
      })
      .onConflictDoNothing();
  }

  console.info("K-Commerce seed completed: 3 categories and 4 demo products.");
  process.exitCode = 0;
}

seed().catch((error: unknown) => {
  console.error("Failed to seed K-Commerce database:", error);
  process.exitCode = 1;
});
