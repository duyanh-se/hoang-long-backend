import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run the Prisma seed');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

const seedAssetsDir = join(process.cwd(), 'prisma', 'seed-assets');

const imageMimeTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function getSeedImageMimeType(fileName: string) {
  const extension = extname(fileName).toLowerCase();
  const mimeType = imageMimeTypes[extension];

  if (!mimeType) {
    throw new Error(`Unsupported seed image type: ${fileName}`);
  }

  return mimeType;
}

async function loadSeedImage(fileName: string) {
  return {
    imageData: await readFile(join(seedAssetsDir, fileName)),
    imageMimeType: getSeedImageMimeType(fileName),
  };
}

async function main() {
  await prisma.consultationItem.deleteMany();
  await prisma.consultationRequest.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.trackingEvent.deleteMany();
  await prisma.visitorSession.deleteMany();
  await prisma.landingFeaturedProduct.deleteMany();
  await prisma.product.deleteMany();
  await prisma.productTag.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.productCategory.deleteMany();

  const categories = [
    {
      name: 'Dầu nhớt xe ga',
      slug: 'dau-nhot-xe-ga',
      description:
        'Các dòng dầu nhớt tối ưu cho xe tay ga phổ thông và cao cấp.',
    },
    {
      name: 'Dầu nhớt xe số',
      slug: 'dau-nhot-xe-so',
      description: 'Dầu nhớt bền nhiệt, phù hợp xe số đi phố và đi tour ngắn.',
    },
    {
      name: 'Dầu nhớt xe côn tay',
      slug: 'dau-nhot-xe-con-tay',
      description:
        'Dầu nhớt hỗ trợ ly hợp ướt, sang số mượt và bảo vệ tải cao.',
    },
    {
      name: 'Lọc nhớt',
      slug: 'loc-nhot',
      description: 'Lọc cặn bẩn, hỗ trợ giữ dầu sạch trong chu kỳ bảo dưỡng.',
    },
    {
      name: 'Lọc gió',
      slug: 'loc-gio',
      description: 'Lọc gió thay thế định kỳ cho xe tay ga và xe số.',
    },
    {
      name: 'Bugi',
      slug: 'bugi',
      description:
        'Bugi đánh lửa ổn định, hỗ trợ khởi động và tiết kiệm nhiên liệu.',
    },
    {
      name: 'Nhông sên dĩa',
      slug: 'nhong-sen-dia',
      description: 'Bộ truyền động thay thế cho nhu cầu vận hành ổn định.',
    },
    {
      name: 'Dung dịch bảo dưỡng',
      slug: 'dung-dich-bao-duong',
      description: 'Dung dịch súc rửa, làm mát và chăm sóc động cơ xe máy.',
    },
  ];

  const brands = [
    {
      name: 'Motul',
      slug: 'motul',
      description: 'Thương hiệu dầu nhớt và dung dịch chăm sóc xe đến từ Pháp.',
    },
    {
      name: 'Shell Advance',
      slug: 'shell-advance',
      description:
        'Dòng dầu nhớt xe máy của Shell, phổ biến cho xe số và xe tay ga.',
    },
    {
      name: 'Liqui Moly',
      slug: 'liqui-moly',
      description: 'Thương hiệu dầu nhớt và phụ gia động cơ từ Đức.',
    },
    {
      name: 'Yamaha Genuine',
      slug: 'yamaha-genuine',
      description: 'Sản phẩm chính hãng Yamaha cho xe máy phổ thông.',
    },
    {
      name: 'Honda Genuine',
      slug: 'honda-genuine',
      description:
        'Phụ tùng chính hãng Honda cho xe máy phổ biến tại Việt Nam.',
    },
    {
      name: 'NGK',
      slug: 'ngk',
      description: 'Thương hiệu bugi được sử dụng rộng rãi cho xe máy.',
    },
    {
      name: 'DID',
      slug: 'did',
      description: 'Thương hiệu sên truyền động chất lượng cao từ Nhật Bản.',
    },
    {
      name: 'Hoàng Long',
      slug: 'hoang-long',
      description: 'Nhóm sản phẩm được Hoàng Long chọn lọc và phân phối.',
    },
  ];

  const tags = [
    { name: 'Bán chạy', slug: 'ban-chay' },
    { name: 'Xe ga', slug: 'xe-ga' },
    { name: 'Xe số', slug: 'xe-so' },
    { name: 'Xe côn tay', slug: 'xe-con-tay' },
    { name: 'Chính hãng', slug: 'chinh-hang' },
    { name: 'Bảo dưỡng định kỳ', slug: 'bao-duong-dinh-ky' },
    { name: 'Tiết kiệm nhiên liệu', slug: 'tiet-kiem-nhien-lieu' },
    { name: 'Hiệu năng cao', slug: 'hieu-nang-cao' },
    { name: 'Phụ tùng thay thế', slug: 'phu-tung-thay-the' },
  ];

  for (const category of categories) {
    await prisma.productCategory.create({ data: category });
  }

  for (const brand of brands) {
    await prisma.brand.create({ data: brand });
  }

  for (const tag of tags) {
    await prisma.productTag.create({ data: tag });
  }

  const products = [
    {
      name: 'Motul Scooter Expert LE 10W-40 0.8L',
      slug: 'motul-scooter-expert-le-10w-40-08l',
      description:
        'Dầu nhớt bán tổng hợp dành cho xe tay ga, vận hành êm và ổn định trong điều kiện đô thị.',
      price: 145000,
      imageFileName: 'motul-scooter.jpg',
      categorySlug: 'dau-nhot-xe-ga',
      brandSlug: 'motul',
      tagSlugs: ['ban-chay', 'xe-ga', 'bao-duong-dinh-ky'],
      specs: {
        viscosity: '10W-40',
        volume: '0.8L',
        oilType: 'Bán tổng hợp',
        vehicle: ['Xe tay ga'],
        interval: '1.500 - 2.000 km',
        highlight: 'Giảm ma sát, máy êm khi đi phố',
      },
    },
    {
      name: 'Shell Advance AX7 10W-40 1L',
      slug: 'shell-advance-ax7-10w-40-1l',
      description:
        'Dầu nhớt công nghệ tổng hợp phù hợp xe số, hỗ trợ bảo vệ động cơ và sang số mượt.',
      price: 135000,
      imageFileName: 'shell.jpg',
      categorySlug: 'dau-nhot-xe-so',
      brandSlug: 'shell-advance',
      tagSlugs: ['xe-so', 'tiet-kiem-nhien-lieu', 'bao-duong-dinh-ky'],
      specs: {
        viscosity: '10W-40',
        volume: '1L',
        oilType: 'Công nghệ tổng hợp',
        vehicle: ['Xe số'],
        standard: 'JASO MA2',
        highlight: 'Sang số mượt, bảo vệ tốt khi dừng chạy liên tục',
      },
    },
    {
      name: 'Liqui Moly Motorbike 4T Street Race 10W-40 1L',
      slug: 'liqui-moly-street-race-10w-40-1l',
      description:
        'Dầu nhớt tổng hợp toàn phần cho xe côn tay, phù hợp nhu cầu vận hành mạnh và tua máy cao.',
      price: 260000,
      imageFileName: 'liqui-moli.webp',
      categorySlug: 'dau-nhot-xe-con-tay',
      brandSlug: 'liqui-moly',
      tagSlugs: ['xe-con-tay', 'hieu-nang-cao', 'chinh-hang'],
      specs: {
        viscosity: '10W-40',
        volume: '1L',
        oilType: 'Tổng hợp toàn phần',
        vehicle: ['Winner', 'Exciter', 'Raider'],
        standard: 'JASO MA2',
        highlight: 'Bảo vệ ly hợp ướt, chịu nhiệt tốt',
      },
    },
    {
      name: 'Yamaha Genuine Oil 10W-40 1L',
      slug: 'yamaha-genuine-oil-10w-40-1l',
      description:
        'Dầu nhớt chính hãng Yamaha, phù hợp bảo dưỡng định kỳ cho nhiều dòng xe Yamaha.',
      price: 125000,
      imageFileName: 'yamaha-genuine.jpg',
      categorySlug: 'dau-nhot-xe-so',
      brandSlug: 'yamaha-genuine',
      tagSlugs: ['xe-so', 'chinh-hang', 'bao-duong-dinh-ky'],
      specs: {
        viscosity: '10W-40',
        volume: '1L',
        oilType: 'Khoáng cao cấp',
        vehicle: ['Sirius', 'Jupiter', 'Exciter'],
        origin: 'Yamaha Genuine Parts',
        highlight: 'Dễ tư vấn cho khách bảo dưỡng chính hãng',
      },
    },
    {
      name: 'Lọc nhớt Honda Winner / SH / Air Blade',
      slug: 'loc-nhot-honda-winner-sh-air-blade',
      description:
        'Lọc nhớt thay thế định kỳ, hỗ trợ giữ dầu sạch và kéo dài độ bền động cơ.',
      price: 85000,
      imageFileName: 'loc-nhot-honda.webp',
      categorySlug: 'loc-nhot',
      brandSlug: 'honda-genuine',
      tagSlugs: ['chinh-hang', 'bao-duong-dinh-ky', 'phu-tung-thay-the'],
      specs: {
        compatible: ['Winner', 'SH', 'Air Blade'],
        replacementCycle: 'Thay cùng mỗi 2 lần thay nhớt',
        material: 'Giấy lọc chuyên dụng',
        highlight: 'Lọc cặn bẩn hiệu quả',
      },
    },
    {
      name: 'Lọc gió Honda Vario / Click 125-150',
      slug: 'loc-gio-honda-vario-click-125-150',
      description:
        'Lọc gió thay thế cho Vario và Click, hỗ trợ lưu lượng gió ổn định cho buồng đốt.',
      price: 95000,
      imageFileName: 'loc-gio-honda.jpg',
      categorySlug: 'loc-gio',
      brandSlug: 'honda-genuine',
      tagSlugs: ['xe-ga', 'chinh-hang', 'phu-tung-thay-the'],
      specs: {
        compatible: ['Vario 125', 'Vario 150', 'Click 125', 'Click 150'],
        replacementCycle: '8.000 - 12.000 km',
        material: 'Sợi giấy lọc bụi mịn',
        highlight: 'Giúp xe thoáng máy và tiết kiệm nhiên liệu',
      },
    },
    {
      name: 'Bugi NGK CR8E chính hãng',
      slug: 'bugi-ngk-cr8e-chinh-hang',
      description:
        'Bugi NGK phổ biến cho nhiều dòng xe số và côn tay, đánh lửa ổn định, dễ thay thế.',
      price: 75000,
      imageFileName: 'bugi.jpg',
      categorySlug: 'bugi',
      brandSlug: 'ngk',
      tagSlugs: ['ban-chay', 'chinh-hang', 'phu-tung-thay-the'],
      specs: {
        model: 'CR8E',
        compatible: ['Winner', 'Exciter', 'Raider', 'Satria'],
        electrode: 'Nickel',
        highlight: 'Khởi động ổn định, đánh lửa đều',
      },
    },
    {
      name: 'Bộ nhông sên dĩa DID 428HD',
      slug: 'bo-nhong-sen-dia-did-428hd',
      description:
        'Bộ truyền động DID cho xe số và côn tay phổ thông, phù hợp nhu cầu thay thế định kỳ.',
      price: 420000,
      imageFileName: 'nhong-sen-dia.jpg',
      categorySlug: 'nhong-sen-dia',
      brandSlug: 'did',
      tagSlugs: ['xe-con-tay', 'hieu-nang-cao', 'phu-tung-thay-the'],
      specs: {
        chainSize: '428HD',
        package: 'Sên + nhông + dĩa',
        compatible: ['Exciter', 'Winner', 'Sonic'],
        highlight: 'Truyền lực ổn định, bền khi đi xa',
      },
    },
    {
      name: 'Liqui Moly Engine Flush 80ml',
      slug: 'liqui-moly-engine-flush-80ml',
      description:
        'Dung dịch súc rửa động cơ trước khi thay nhớt, hỗ trợ làm sạch cặn bẩn và dầu cũ.',
      price: 65000,
      imageFileName: 'liqui.jpg',
      categorySlug: 'dung-dich-bao-duong',
      brandSlug: 'liqui-moly',
      tagSlugs: ['bao-duong-dinh-ky', 'chinh-hang'],
      specs: {
        volume: '80ml',
        usage: 'Dùng trước khi xả dầu cũ',
        compatible: ['Xe ga', 'Xe số', 'Xe côn tay'],
        highlight: 'Làm sạch nhanh trong quy trình bảo dưỡng',
      },
    },
    {
      name: 'Motul Motocool Expert 1L',
      slug: 'motul-motocool-expert-1l',
      description:
        'Nước làm mát pha sẵn cho xe máy làm mát bằng dung dịch, giúp ổn định nhiệt độ vận hành.',
      price: 180000,
      imageFileName: 'motul.jpg',
      categorySlug: 'dung-dich-bao-duong',
      brandSlug: 'motul',
      tagSlugs: ['xe-ga', 'xe-con-tay', 'bao-duong-dinh-ky'],
      specs: {
        volume: '1L',
        type: 'Pha sẵn',
        compatible: ['SH', 'PCX', 'Winner', 'Exciter'],
        highlight: 'Bảo vệ két nước và ổn định nhiệt',
      },
    },
  ];

  for (const product of products) {
    const { categorySlug, brandSlug, tagSlugs, imageFileName, ...productData } =
      product;
    const category = categories.find((item) => item.slug === categorySlug);
    const brand = brands.find((item) => item.slug === brandSlug);

    if (!category || !brand) {
      throw new Error(`Invalid seed taxonomy for product ${product.name}`);
    }

    const image = await loadSeedImage(imageFileName);

    await prisma.product.create({
      data: {
        ...productData,
        imageData: image.imageData,
        imageMimeType: image.imageMimeType,
        isActive: true,
        category: { connect: { slug: categorySlug } },
        brand: { connect: { slug: brandSlug } },
        tags: {
          connect: tagSlugs.map((slug) => ({ slug })),
        },
      },
    });
  }

  const featuredProducts = [
    {
      productSlug: 'motul-scooter-expert-le-10w-40-08l',
      badge: 'Bán chạy xe ga',
      sortOrder: 1,
      titleOverride: 'Combo dầu nhớt xe ga đi phố',
      descriptionOverride:
        'Lựa chọn nổi bật cho khách đi xe tay ga hằng ngày, cần máy êm và thay nhanh tại cửa hàng.',
    },
    {
      productSlug: 'liqui-moly-street-race-10w-40-1l',
      badge: 'Hiệu năng cao',
      sortOrder: 2,
      titleOverride: 'Dầu nhớt xe côn tay cao cấp',
      descriptionOverride:
        'Sản phẩm phù hợp nhóm khách ưu tiên độ bền nhiệt, sang số mượt và bảo vệ ly hợp ướt.',
    },
    {
      productSlug: 'bugi-ngk-cr8e-chinh-hang',
      badge: 'Phụ tùng thay nhanh',
      sortOrder: 3,
      titleOverride: 'Bugi chính hãng dễ tư vấn',
      descriptionOverride:
        'Mặt hàng nhỏ gọn, giá dễ chốt, phù hợp gợi ý kèm trong combo bảo dưỡng định kỳ.',
    },
    {
      productSlug: 'bo-nhong-sen-dia-did-428hd',
      badge: 'Bảo dưỡng truyền động',
      sortOrder: 4,
      titleOverride: 'Bộ nhông sên dĩa cho xe côn tay',
      descriptionOverride:
        'Sản phẩm giá trị cao, phù hợp hiển thị nổi bật để tăng nhu cầu tư vấn và báo giá.',
    },
  ];

  for (const featuredProduct of featuredProducts) {
    const { productSlug, ...featuredProductData } = featuredProduct;

    await prisma.landingFeaturedProduct.create({
      data: {
        ...featuredProductData,
        isActive: true,
        product: { connect: { slug: productSlug } },
      },
    });
  }

  await prisma.$disconnect();
}

main().catch(async (error: unknown) => {
  console.error('Seed failed:', error);
  await prisma.$disconnect();
  process.exitCode = 1;
});
