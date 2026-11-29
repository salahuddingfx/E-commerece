CREATE DATABASE IF NOT EXISTS `shopverse_bd` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `shopverse_bd`;

CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(64) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `price` INT NOT NULL,
  `original_price` INT NULL,
  `image` VARCHAR(500) NOT NULL,
  `images` JSON NULL,
  `category` VARCHAR(100) NOT NULL,
  `rating` DECIMAL(2,1) DEFAULT 4.5,
  `reviews_count` INT DEFAULT 0,
  `description` TEXT NOT NULL,
  `sizes` JSON NULL,
  `colors` JSON NULL,
  `in_stock` TINYINT(1) DEFAULT 1,
  `badge` VARCHAR(50) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_code` VARCHAR(40) NOT NULL UNIQUE,
  `customer_name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `email` VARCHAR(160) NULL,
  `division` VARCHAR(60) NOT NULL,
  `district` VARCHAR(60) NOT NULL,
  `upazila` VARCHAR(80) NOT NULL,
  `full_address` TEXT NOT NULL,
  `payment_method` VARCHAR(60) NOT NULL,
  `mfs_number` VARCHAR(30) NULL,
  `trx_id` VARCHAR(80) NULL,
  `delivery_fee` INT NOT NULL DEFAULT 0,
  `total` INT NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'processing',
  `estimated_delivery` VARCHAR(80) NOT NULL,
  `tracking` JSON NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `product_image` VARCHAR(500) NULL,
  `selected_size` VARCHAR(60) NULL,
  `selected_color` VARCHAR(60) NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `price` INT NOT NULL,
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `avatar` VARCHAR(10) NOT NULL,
  `rating` INT NOT NULL DEFAULT 5,
  `date` DATE NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `comment` TEXT NOT NULL,
  `product` VARCHAR(200) NOT NULL,
  `helpful` INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS `contacts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `subject` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
