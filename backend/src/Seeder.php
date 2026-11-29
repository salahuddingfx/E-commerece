<?php

declare(strict_types=1);

namespace App;

use PDO;

class Seeder
{
    public static function run(PDO $pdo): void
    {
        // 1. Seed default admin
        $adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
        if ($adminCount === 0) {
            $stmt = $pdo->prepare('INSERT INTO admins (username, password_hash, name) VALUES (?, ?, ?)');
            $stmt->execute(['admin', password_hash('admin123', PASSWORD_DEFAULT), 'ShopVerse Admin']);
        }

        // 2. Seed products
        $prodCount = (int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
        if ($prodCount === 0) {
            $products = [
                [
                    'Classic White Sneakers', 4990, 6500,
                    'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500',
                    ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500', 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500'],
                    'Footwear', 4.5, 128,
                    'Premium white sneakers crafted with genuine leather upper and cushioned sole for all-day comfort. Ideal for Dhaka city walks and everyday wear.',
                    ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'], ['White', 'Off-White', 'Cream'], 'Sale'
                ],
                [
                    'Leather Crossbody Bag', 6800, null,
                    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500',
                    ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500'],
                    'Bags', 4.8, 95,
                    'Handcrafted leather crossbody bag with adjustable strap and multiple compartments. Made from premium Bangladeshi full-grain leather.',
                    ['One Size'], ['Brown', 'Black', 'Tan'], 'New'
                ],
                [
                    'Wireless Noise-Cancelling Headphones', 14500, 17500,
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
                    ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500'],
                    'Electronics', 4.7, 312,
                    'Experience immersive sound with active noise cancellation, 30-hour battery life, and ultra-comfortable ear cushions.',
                    ['One Size'], ['Matte Black', 'Silver', 'Navy'], 'Bestseller'
                ],
                [
                    'Minimalist Analog Watch', 8900, null,
                    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500',
                    ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500', 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=500'],
                    'Accessories', 4.6, 76,
                    'Minimalist watch with Japanese quartz movement, sapphire crystal glass, and genuine leather strap. Water-resistant up to 50 meters.',
                    ['One Size'], ['Silver/Brown', 'Gold/Black', 'Rose Gold/Blush'], null
                ],
                [
                    'Organic Cotton T-Shirt', 1290, 1650,
                    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
                    ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500'],
                    'Clothing', 4.3, 204,
                    'Ultra-soft 220 GSM combed organic cotton t-shirt with a relaxed fit. Breathable for tropical weather.',
                    ['S', 'M', 'L', 'XL', 'XXL'], ['White', 'Black', 'Navy', 'Heather Gray', 'Olive'], 'Eco'
                ],
                [
                    'Ceramic Pour-Over Coffee Set', 2950, null,
                    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500',
                    ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500'],
                    'Home & Living', 4.9, 58,
                    'Artisan-crafted ceramic pour-over coffee dripper and mug set. Includes a reusable stainless steel mesh filter.',
                    ['One Size'], ['Matte White', 'Matte Black', 'Speckled Gray'], 'Popular'
                ],
                [
                    'Running Performance Jacket', 5490, 6990,
                    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500',
                    ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500'],
                    'Clothing', 4.4, 142,
                    'Lightweight, breathable windbreaker jacket with reflective details and water-repellent outer shell.',
                    ['S', 'M', 'L', 'XL'], ['Black', 'Slate Blue', 'Olive'], 'Sale'
                ],
                [
                    'Bamboo Sunglasses', 2450, null,
                    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
                    ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500'],
                    'Accessories', 4.2, 89,
                    'Eco-friendly bamboo frame sunglasses with polarized UV400 lenses. Lightweight and durable.',
                    ['One Size'], ['Natural', 'Dark Walnut', 'Cherry'], 'Eco'
                ],
                [
                    'Smart Fitness Tracker', 7990, 9500,
                    'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500',
                    ['https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500'],
                    'Electronics', 4.5, 267,
                    'Advanced fitness tracker with heart rate monitoring, GPS, sleep tracking, and 7-day battery life.',
                    ['S/M', 'L/XL'], ['Black', 'White', 'Champagne'], 'Bestseller'
                ],
                [
                    'Handwoven Throw Blanket', 3490, null,
                    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500',
                    ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500'],
                    'Home & Living', 4.8, 43,
                    'Soft handwoven cotton throw blanket crafted by local artisans. Machine washable.',
                    ['50x60 in', '60x80 in'], ['Ivory', 'Charcoal', 'Sand', 'Sage'], null
                ],
                [
                    'Vintage Denim Jacket', 4890, null,
                    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500',
                    ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500'],
                    'Clothing', 4.6, 118,
                    'Classic vintage-wash denim jacket with brass buttons, chest pockets, and adjustable waist tabs.',
                    ['S', 'M', 'L', 'XL'], ['Light Wash', 'Medium Wash', 'Dark Wash'], null
                ],
                [
                    'Portable Bluetooth Speaker', 2290, 2990,
                    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500',
                    ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'],
                    'Electronics', 4.3, 189,
                    'Compact waterproof Bluetooth speaker with 360 sound and 12-hour battery life.',
                    ['One Size'], ['Black', 'Crimson', 'Teal', 'Sand'], 'Sale'
                ],
            ];

            $stmt = $pdo->prepare('INSERT INTO products (name, price, original_price, image, images, category, rating, reviews_count, description, sizes, colors, badge) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            foreach ($products as $p) {
                $stmt->execute([
                    $p[0], $p[1], $p[2], $p[3],
                    json_encode($p[4]), $p[5], $p[6], $p[7], $p[8],
                    json_encode($p[9]), json_encode($p[10]), $p[11]
                ]);
            }
        }

        // 3. Seed reviews
        $revCount = (int) $pdo->query('SELECT COUNT(*) FROM reviews')->fetchColumn();
        if ($revCount === 0) {
            $reviews = [
                ['Tahmid Hasan', 'TH', 5, '2026-11-15', 'Super fast delivery in Dhaka!', 'Ordered the white sneakers and received them at Banani within 24 hours. The leather quality and packaging exceeded expectations.', 'Classic White Sneakers', 24],
                ['Nusrat Jahan', 'NJ', 5, '2026-11-10', 'Genuine leather craftsmanship', 'The crossbody bag is stunning and feels very durable. Paid easily via bKash at checkout. Highly recommend ShopVerse BD!', 'Leather Crossbody Bag', 18],
                ['Rafiqul Islam', 'RI', 5, '2026-11-05', 'Best ANC headphones at this price', 'Noise cancellation blocks out Dhaka traffic completely during my commute. Battery easily lasts the whole week.', 'Wireless Noise-Cancelling Headphones', 42],
                ['Farhana Rahman', 'FR', 5, '2026-10-28', 'Minimalist and elegant', 'Bought the analog watch as a gift. Looks even sharper in person and arrived in Chattogram in 2 days.', 'Minimalist Analog Watch', 15],
                ['Sadia Afrin', 'SA', 4, '2026-10-20', 'Soft & breathable cotton', '220 GSM fabric feels really premium and comfortable for our weather. Will order more colors soon.', 'Organic Cotton T-Shirt', 31],
                ['Tanvir Ahmed', 'TA', 5, '2026-10-15', 'Elevated my morning coffee', 'The ceramic pour-over set is restaurant grade. Cash on delivery in Sylhet was super smooth.', 'Ceramic Pour-Over Coffee Set', 27],
            ];
            $stmt = $pdo->prepare('INSERT INTO reviews (name, avatar, rating, date, title, comment, product, helpful) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
            foreach ($reviews as $r) {
                $stmt->execute($r);
            }
        }

        // 4. Seed demo orders
        $orderCount = (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
        if ($orderCount === 0) {
            $demoOrders = [
                [
                    'SV-DEMO123', 'Tahmid Hasan', '01700000000', 'tahmid@example.com',
                    'Dhaka', 'Dhaka', 'Banani', 'House 42, Road 11, Banani, Dhaka',
                    'Cash on Delivery', null, null, 0, 7570, 'shipped', 'Nov 30, 2026',
                    [
                        ['step' => 'Order Placed', 'date' => 'Nov 28, 2026', 'done' => true],
                        ['step' => 'Confirmed & Packing', 'date' => 'Nov 28, 2026', 'done' => true],
                        ['step' => 'Handed to Courier', 'date' => 'Nov 29, 2026', 'done' => true],
                        ['step' => 'Out for Delivery', 'date' => 'Nov 30, 2026', 'done' => false],
                        ['step' => 'Delivered', 'date' => '—', 'done' => false],
                    ],
                    [
                        [1, 'Classic White Sneakers', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500', 'EU 42', 'White', 1, 4990],
                        [5, 'Organic Cotton T-Shirt', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 'L', 'White', 2, 1290],
                    ]
                ],
                [
                    'SV-DEMO120', 'Tahmid Hasan', '01700000000', 'tahmid@example.com',
                    'Dhaka', 'Dhaka', 'Banani', 'House 42, Road 11, Banani, Dhaka',
                    'bKash / Nagad', '01700000000', 'BK99887766', 0, 6800, 'delivered', 'Delivered Nov 26, 2026',
                    [
                        ['step' => 'Order Placed', 'date' => 'Nov 24, 2026', 'done' => true],
                        ['step' => 'Confirmed & Packing', 'date' => 'Nov 24, 2026', 'done' => true],
                        ['step' => 'Handed to Courier', 'date' => 'Nov 25, 2026', 'done' => true],
                        ['step' => 'Out for Delivery', 'date' => 'Nov 26, 2026', 'done' => true],
                        ['step' => 'Delivered', 'date' => 'Nov 26, 2026', 'done' => true],
                    ],
                    [
                        [2, 'Leather Crossbody Bag', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500', 'One Size', 'Brown', 1, 6800],
                    ]
                ]
            ];

            $oStmt = $pdo->prepare('INSERT INTO orders (order_code, customer_name, phone, email, division, district, upazila, full_address, payment_method, mfs_number, trx_id, delivery_fee, total, status, estimated_delivery, tracking) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $iStmt = $pdo->prepare('INSERT INTO order_items (order_id, product_id, product_name, product_image, selected_size, selected_color, quantity, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');

            foreach ($demoOrders as $o) {
                $oStmt->execute([
                    $o[0], $o[1], $o[2], $o[3], $o[4], $o[5], $o[6], $o[7],
                    $o[8], $o[9], $o[10], $o[11], $o[12], $o[13], $o[14], json_encode($o[15])
                ]);
                $orderId = (int) $pdo->lastInsertId();
                foreach ($o[16] as $item) {
                    $iStmt->execute([$orderId, $item[0], $item[1], $item[2], $item[3], $item[4], $item[5], $item[6]]);
                }
            }
        }
    }
}
