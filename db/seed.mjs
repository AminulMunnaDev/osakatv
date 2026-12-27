import fs from 'node:fs'
import path from 'node:path'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const envPath = path.join(process.cwd(), '.env.local')
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('Error: DATABASE_URL is not set in .env.local or environment.')
  process.exit(1)
}

const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  connectionString.includes('sslmode=require')

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
})

const shouldReset = process.argv.includes('--reset')

const PRODUCT_TYPES = [
  'Frameless 4K',
  'Double Glass',
  'Voice Control',
  'Android Smart',
  'Google Certified',
]

const HERO_SLIDES = [
  {
    title: 'OSAKA 65" Google TV — Cinema at Home',
    description:
      'Ultra-vivid 4K UHD display with Dolby Audio, bezel-less metallic frame, and built-in Google Assistant for effortless entertainment.',
    image_url:
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1600&q=80',
    display_order: 1,
    is_active: true,
  },
  {
    title: '32 Years of Innovation & Trust',
    description:
      'Over 2 million televisions and home appliances powering households across Bangladesh with reliable Osaka engineering.',
    image_url:
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1600&q=80',
    display_order: 2,
    is_active: true,
  },
  {
    title: 'Smart Living — Fans & Kitchen Essentials',
    description:
      'Stay cool through every season with long-backup rechargeable fans and cook smarter with precision Osaka kitchen cookers.',
    image_url:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=80',
    display_order: 3,
    is_active: true,
  },
]

const PRODUCTS = [
  // 24 inch TVs
  {
    name: 'Basic Frameless - Double Glass',
    category: '24 inch',
    size: '24"',
    price: 11500,
    original_price: 13000,
    discount_percentage: '12% OFF',
    description:
      'Compact 24-inch HD LED TV with edge-to-edge frameless styling and protective tempered double glass. Crisp visuals, low power consumption, HDMI & USB ports, ideal for bedrooms and offices.',
    image_url:
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Smart Frameless - Android Smart',
    category: '24 inch',
    size: '24"',
    price: 14200,
    original_price: 16000,
    discount_percentage: '11% OFF',
    description:
      '24-inch Android Smart LED TV with built-in Wi-Fi, YouTube, Netflix, and screen mirroring. Ultra-slim frameless profile with rich stereo speakers.',
    image_url:
      'https://images.unsplash.com/photo-1567690187548-f07b1d7bf5a9?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },

  // 32 inch TVs
  {
    name: 'Regular Series - Android Smart',
    category: '32 inch',
    size: '32"',
    price: 17900,
    original_price: 20500,
    discount_percentage: '13% OFF',
    description:
      'Our bestselling 32-inch HD Ready Smart LED Television. Features vivid A+ grade panel, built-in Wi-Fi, 2x HDMI, 2x USB, and crystal-clear surround sound.',
    image_url:
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Gold Series - Double Glass',
    category: '32 inch',
    size: '32"',
    price: 20500,
    original_price: 23000,
    discount_percentage: 'HOT',
    description:
      'Premium 32-inch Gold Series TV engineered with impact-resistant double glass protection, enhanced brightness, and voice remote compatibility.',
    image_url:
      'https://images.unsplash.com/photo-1577979749830-f1d742b96791?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Google TV - Voice Control',
    category: '32 inch',
    size: '32"',
    price: 22900,
    original_price: 25500,
    discount_percentage: 'NEW',
    description:
      'Official Google TV experience on a 32-inch frameless display. Includes Bluetooth voice remote, Chromecast built-in, Google Play Store, and Dolby Audio.',
    image_url:
      'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },

  // 43 inch TVs
  {
    name: 'Regular Series - Frameless 4K',
    category: '43 inch',
    size: '43"',
    price: 28900,
    original_price: 33000,
    discount_percentage: '12% OFF',
    description:
      '43-inch Full HD / 4K-ready frameless Smart TV with wide 178-degree viewing angle, fast quad-core processor, and immersive dual box speakers.',
    image_url:
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Gold Series - Voice Control',
    category: '43 inch',
    size: '43"',
    price: 32500,
    original_price: 36000,
    discount_percentage: '10% OFF',
    description:
      '43-inch Gold Series UHD Smart TV featuring HDR10 support, voice search remote, ultra-slim metallic bezel, and smooth motion processing for sports.',
    image_url:
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Google TV - Google Certified',
    category: '43 inch',
    size: '43"',
    price: 35900,
    original_price: 39900,
    discount_percentage: '10% OFF',
    description:
      'Certified 43-inch 4K Google TV with Dolby Vision & Atmos, hands-free Google Assistant, 5GHz dual-band Wi-Fi, and 2GB RAM + 16GB storage.',
    image_url:
      'https://images.unsplash.com/photo-1567690187548-f07b1d7bf5a9?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },

  // 50 inch TVs
  {
    name: 'Gold Series - Frameless 4K',
    category: '50 inch',
    size: '50"',
    price: 44500,
    original_price: 49500,
    discount_percentage: '10% OFF',
    description:
      'Expansive 50-inch 4K UHD LED TV delivering razor-sharp detail, vibrant HDR color accuracy, and cinema-grade audio for modern living rooms.',
    image_url:
      'https://images.unsplash.com/photo-1577979749830-f1d742b96791?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Google TV - Google Certified',
    category: '50 inch',
    size: '50"',
    price: 48900,
    original_price: 54000,
    discount_percentage: 'NEW',
    description:
      '50-inch 4K Ultra HD Google TV with MEMC smooth motion, Dolby Audio, Bluetooth 5.0, and instant access to Netflix, Prime Video, and YouTube.',
    image_url:
      'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },

  // 65 inch TVs
  {
    name: 'Google TV - Frameless 4K',
    category: '65 inch',
    size: '65"',
    price: 74900,
    original_price: 84000,
    discount_percentage: '11% OFF',
    description:
      'Flagship 65-inch 4K UHD Bezel-less Google TV. Engineered with wide color gamut, HDR10+, Dolby Audio, and ultra-fast Wi-Fi for a true theater experience at home.',
    image_url:
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },

  // Fans
  {
    name: 'Table Fan - Rechargeable',
    category: '12 inch',
    size: '12"',
    price: 3450,
    original_price: 3900,
    discount_percentage: '12% OFF',
    description:
      'Compact 12-inch AC/DC rechargeable table fan with up to 8 hours of battery backup, built-in LED night light, USB phone charging port, and quiet high-speed motor.',
    image_url:
      'https://images.unsplash.com/photo-1618941716939-553df3c6c278?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Table Fan - Rechargeable',
    category: '16 inch',
    size: '16"',
    price: 4650,
    original_price: 5200,
    discount_percentage: '11% OFF',
    description:
      'Powerful 16-inch rechargeable table fan with dual 6V batteries, 3-speed oscillation, overcharge protection, and silent aerodynamic 5-blade design.',
    image_url:
      'https://images.unsplash.com/photo-1618941716939-553df3c6c278?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Stand Fan - Rechargeable',
    category: '16 inch',
    size: '16"',
    price: 5400,
    original_price: 6000,
    discount_percentage: '10% OFF',
    description:
      'Height-adjustable 16-inch rechargeable pedestal stand fan with remote control, 9-hour backup on low speed, and wide-angle oscillation for living rooms.',
    image_url:
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Stand Fan - Rechargeable',
    category: '18 inch',
    size: '18"',
    price: 6450,
    original_price: 7200,
    discount_percentage: 'HOT',
    description:
      'Heavy-duty 18-inch rechargeable stand fan with high-torque copper motor, long-life sealed lead-acid battery, and strong airflow across large rooms.',
    image_url:
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },

  // Cookers
  {
    name: 'Osaka Deluxe Rice Cooker 2.8L',
    category: 'Cooker',
    size: 'Cooker',
    price: 3200,
    original_price: 3650,
    discount_percentage: '12% OFF',
    description:
      '2.8-liter double-pot stainless steel lid rice cooker with non-stick inner bowl, automatic keep-warm mode, and steamer tray for healthy family meals.',
    image_url:
      'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Osaka Smart Induction Cooker 2200W',
    category: 'Cooker',
    size: 'Cooker',
    price: 4450,
    original_price: 5000,
    discount_percentage: 'NEW',
    description:
      'High-efficiency 2200W crystal-glass induction cooker with digital touch controls, 8 preset cooking modes, child safety lock, and overheat protection.',
    image_url:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
  {
    name: 'Osaka Infrared Ceramic Cooker',
    category: 'Cooker',
    size: 'Cooker',
    price: 4850,
    original_price: 5400,
    discount_percentage: '10% OFF',
    description:
      'Universal infrared cooker compatible with all flat-bottom cookware (steel, ceramic, glass, aluminum). Fast halogen heating with precision temperature dial.',
    image_url:
      'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=900&q=80',
    is_active: true,
  },
]

const GALLERY_ITEMS = [
  {
    caption: 'OSAKA Flagship 4K TV Display Wall',
    image_url:
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80',
    display_order: 1,
    is_active: true,
  },
  {
    caption: 'Modern Living Room Setup with Google TV',
    image_url:
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80',
    display_order: 2,
    is_active: true,
  },
  {
    caption: 'Precision Quality Testing & Inspection',
    image_url:
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',
    display_order: 3,
    is_active: true,
  },
  {
    caption: 'Official Dhaka Electronics Showroom',
    image_url:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
    display_order: 4,
    is_active: true,
  },
  {
    caption: 'Smart Kitchen Appliances Collection',
    image_url:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    display_order: 5,
    is_active: true,
  },
  {
    caption: 'Ultra-Slim Bezel-Less Engineering',
    image_url:
      'https://images.unsplash.com/photo-1567690187548-f07b1d7bf5a9?auto=format&fit=crop&w=900&q=80',
    display_order: 6,
    is_active: true,
  },
  {
    caption: 'Customer Experience & Consultation Desk',
    image_url:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    display_order: 7,
    is_active: true,
  },
  {
    caption: 'Home Theater Visual Excellence',
    image_url:
      'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=900&q=80',
    display_order: 8,
    is_active: true,
  },
]

try {
  // Ensure schema exists first
  const schemaPath = path.join(process.cwd(), 'db', 'schema.sql')
  const schemaSql = fs.readFileSync(schemaPath, 'utf8')
  await pool.query(schemaSql)

  if (shouldReset) {
    await pool.query('TRUNCATE TABLE products, product_types, hero_slides, gallery RESTART IDENTITY')
    console.log('Cleared existing demo tables (--reset).')
  }

  // 1. Seed product_types
  let typesInserted = 0
  for (const name of PRODUCT_TYPES) {
    const res = await pool.query(
      'INSERT INTO product_types (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      [name]
    )
    typesInserted += res.rowCount || 0
  }

  // 2. Seed hero_slides
  const { rows: slideCountRows } = await pool.query('SELECT COUNT(*)::int AS count FROM hero_slides')
  let slidesInserted = 0
  if (slideCountRows[0].count === 0) {
    for (const slide of HERO_SLIDES) {
      await pool.query(
        `INSERT INTO hero_slides (title, description, image_url, display_order, is_active)
         VALUES ($1, $2, $3, $4, $5)`,
        [slide.title, slide.description, slide.image_url, slide.display_order, slide.is_active]
      )
      slidesInserted++
    }
  }

  // 3. Seed products
  const { rows: productCountRows } = await pool.query('SELECT COUNT(*)::int AS count FROM products')
  let productsInserted = 0
  if (productCountRows[0].count === 0) {
    for (const p of PRODUCTS) {
      await pool.query(
        `INSERT INTO products (name, category, size, price, original_price, discount_percentage, description, image_url, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          p.name,
          p.category,
          p.size,
          p.price,
          p.original_price,
          p.discount_percentage,
          p.description,
          p.image_url,
          p.is_active,
        ]
      )
      productsInserted++
    }
  }

  // 4. Seed gallery
  const { rows: galleryCountRows } = await pool.query('SELECT COUNT(*)::int AS count FROM gallery')
  let galleryInserted = 0
  if (galleryCountRows[0].count === 0) {
    for (const item of GALLERY_ITEMS) {
      await pool.query(
        `INSERT INTO gallery (caption, image_url, display_order, is_active)
         VALUES ($1, $2, $3, $4)`,
        [item.caption, item.image_url, item.display_order, item.is_active]
      )
      galleryInserted++
    }
  }

  // 5. Seed demo admin user
  const demoAdminEmail = 'admin@osakagroup.com'
  const demoAdminPass = 'admin123'
  const passwordHash = await bcrypt.hash(demoAdminPass, 12)
  const adminRes = await pool.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [demoAdminEmail, passwordHash]
  )
  const adminInserted = adminRes.rowCount || 0

  console.log(
    `Demo seed complete: ${typesInserted} product types, ${slidesInserted} hero slides, ${productsInserted} products, ${galleryInserted} gallery photos, ${adminInserted} admin user.`
  )
} catch (err) {
  console.error('Failed to seed PostgreSQL database:', err)
  process.exitCode = 1
} finally {
  await pool.end()
}
