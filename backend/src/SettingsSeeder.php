<?php

declare(strict_types=1);

namespace App;

use PDO;

class SettingsSeeder
{
    public static function run(PDO $pdo): void
    {
        $defaults = [
            'marquee' => [
                'enabled' => true,
                'items' => [
                    'Complimentary delivery nationwide on orders over ৳3,000',
                    'Dhaka 24–48H Express & 64 Districts Coverage',
                    'Cash on Delivery, bKash, Nagad & Cards Accepted',
                    'Track Orders via Order ID or Phone Number',
                ],
            ],
            'hero_slides' => [
                [
                    'eyebrow' => 'Autumn / Winter 2026',
                    'title' => 'Quiet Luxury,',
                    'highlight' => 'Tailored Daily',
                    'desc' => 'Handcrafted essentials and architectural silhouettes designed for enduring presence.',
                    'image' => 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600',
                    'ctaText' => 'Explore Collection',
                    'ctaLink' => '/shop',
                ],
                [
                    'eyebrow' => 'Acoustics & Wearables',
                    'title' => 'Precision Meets',
                    'highlight' => 'Pure Sound',
                    'desc' => 'Minimalist wireless audio and precision timepieces engineered with tactile materials.',
                    'image' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600',
                    'ctaText' => 'Shop Electronics',
                    'ctaLink' => '/shop?category=Electronics',
                ],
                [
                    'eyebrow' => 'Private Archive Sale',
                    'title' => 'Artisan Leather',
                    'highlight' => '& Footwear',
                    'desc' => 'Full-grain leather goods and sculpted footwear — now up to 40% off for a limited window.',
                    'image' => 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600',
                    'ctaText' => 'View Archive',
                    'ctaLink' => '/shop?category=Bags',
                ],
            ],
            'promo_banner' => [
                'enabled' => true,
                'eyebrow' => 'Seasonal Archive',
                'title' => 'Crafted for',
                'highlight' => 'Longevity',
                'desc' => 'Enjoy up to 40% off selected leather goods, precision electronics, and organic wardrobe staples during our seasonal archive event.',
                'image' => 'https://images.unsplash.com/photo-1483985988635-76728e1935b8?w=1000',
                'ctaText' => 'Shop the Archive',
                'ctaLink' => '/shop',
            ],
            'contact_footer' => [
                'brandDesc' => 'Modern essentials crafted with enduring materials, quiet precision, and timeless proportion.',
                'email1' => 'support@shopverse.com.bd',
                'email2' => 'press@shopverse.com.bd',
                'phone1' => '+880 1711-000000',
                'phone2' => 'Sat–Thu, 10AM–8PM BST',
                'addressLine1' => 'House 42, Road 11, Banani',
                'addressLine2' => 'Dhaka 1213, Bangladesh',
                'hoursLine1' => 'Sat–Thu: 10AM – 8PM',
                'hoursLine2' => 'Fri: 3PM – 8PM',
                'copyright' => '© 2026 ShopVerse Bangladesh. All rights reserved.',
                'facebook' => 'https://facebook.com',
                'instagram' => 'https://instagram.com',
                'twitter' => 'https://twitter.com',
                'youtube' => 'https://youtube.com',
            ],
            'about_page' => [
                'eyebrow' => 'Our Heritage',
                'title' => 'About ShopVerse',
                'subtitle' => 'Founded on the belief that everyday objects should carry enduring quality, quiet proportion, and honest materials.',
                'storyLabel' => 'Established 2020',
                'storyTitle' => 'Our Story',
                'storyP1' => 'ShopVerse began in 2020 with a focused premise: bring together thoughtfully engineered essentials under one roof without unnecessary markup.',
                'storyP2' => 'What started as a small seasonal edit has evolved into a nationwide destination featuring independent ateliers and heritage workshops across apparel, leather, audio, and home.',
                'storyP3' => 'Every item in our catalogue is evaluated in-house for tactile quality, longevity, and repairability before it ever reaches our clients.',
                'storyImage' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800',
                'stats' => [
                    ['value' => '50K+', 'label' => 'Clients Nationwide'],
                    ['value' => '2,000+', 'label' => 'Curated Pieces'],
                    ['value' => '64', 'label' => 'Districts Covered'],
                    ['value' => '4.9', 'label' => 'Client Rating'],
                ],
                'values' => [
                    ['title' => 'Craftsmanship', 'desc' => 'Every piece is vetted for material integrity, enduring finish, and balanced proportion.'],
                    ['title' => 'Responsibility', 'desc' => 'Committed to traceable sourcing, minimal packaging, and lower-impact logistics.'],
                    ['title' => 'Precision', 'desc' => 'Thoughtful engineering across every category, from tactile leather to acoustic hardware.'],
                    ['title' => 'Client Care', 'desc' => 'Dedicated personal support and effortless post-purchase service across Bangladesh.'],
                ],
                'team' => [
                    ['name' => 'Arafat Chowdhury', 'role' => 'Founder & CEO', 'image' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300'],
                    ['name' => 'Tasnim Tabassum', 'role' => 'Creative Director', 'image' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300'],
                    ['name' => 'Mahmudul Hasan', 'role' => 'Head of Engineering', 'image' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300'],
                    ['name' => 'Zarin Tasnim', 'role' => 'Brand Strategy', 'image' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300'],
                ],
            ],
        ];

        $stmt = $pdo->prepare('INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)');
        foreach ($defaults as $key => $val) {
            $stmt->execute([$key, json_encode($val, JSON_UNESCAPED_UNICODE)]);
        }

        // Seed default coupons
        $couponCount = (int) $pdo->query('SELECT COUNT(*) FROM coupons')->fetchColumn();
        if ($couponCount === 0) {
            $cStmt = $pdo->prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order, active) VALUES (?, ?, ?, ?, ?)');
            $cStmt->execute(['WELCOME10', 'percent', 10, 1500, 1]);
            $cStmt->execute(['DHAKA150', 'fixed', 150, 2000, 1]);
        }
    }
}
