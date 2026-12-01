<?php

declare(strict_types=1);

use App\Database;
use App\EventBus;
use App\Seeder;
use App\SettingsSeeder;
use App\UploadHelper;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;
use Slim\Views\PhpRenderer;

require __DIR__ . '/../vendor/autoload.php';

session_start();

// Serve static uploaded files directly when using PHP built-in server
if (PHP_SAPI === 'cli-server') {
    $uriPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $file = __DIR__ . $uriPath;
    if ($uriPath !== '/' && is_file($file)) {
        return false;
    }
}

$pdo = Database::connect();
Seeder::run($pdo);
SettingsSeeder::run($pdo);

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();
$app->addErrorMiddleware(true, true, true);

// CORS Middleware for React Frontend
$app->add(function (Request $request, $handler): Response {
    if ($request->getMethod() === 'OPTIONS') {
        $response = new \Slim\Psr7\Response();
        return $response
            ->withHeader('Access-Control-Allow-Origin', '*')
            ->withHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
            ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    }

    $response = $handler->handle($request);
    return $response
        ->withHeader('Access-Control-Allow-Origin', '*')
        ->withHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
        ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
});

$renderer = new PhpRenderer(__DIR__ . '/../views');

function jsonResponse(Response $response, array $data, int $status = 200): Response
{
    $response->getBody()->write(json_encode($data, JSON_UNESCAPED_UNICODE));
    return $response->withHeader('Content-Type', 'application/json')->withStatus($status);
}

function formatProduct(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'price' => (int) $row['price'],
        'originalPrice' => $row['original_price'] !== null ? (int) $row['original_price'] : null,
        'image' => $row['image'],
        'images' => json_decode($row['images'] ?? '[]', true) ?: [$row['image']],
        'category' => $row['category'],
        'rating' => (float) $row['rating'],
        'reviews' => (int) $row['reviews_count'],
        'description' => $row['description'],
        'sizes' => json_decode($row['sizes'] ?? '[]', true) ?: ['One Size'],
        'colors' => json_decode($row['colors'] ?? '[]', true) ?: ['Default'],
        'inStock' => (bool) $row['in_stock'],
        'badge' => $row['badge'],
    ];
}

function buildTrackingForStatus(string $status): array
{
    $today = date('M d, Y');
    $steps = [
        ['step' => 'Order Placed', 'key' => 'processing'],
        ['step' => 'Confirmed & Packing', 'key' => 'confirmed'],
        ['step' => 'Handed to Courier', 'key' => 'shipped'],
        ['step' => 'Out for Delivery', 'key' => 'out_for_delivery'],
        ['step' => 'Delivered', 'key' => 'delivered'],
    ];

    $orderMap = [
        'processing' => 0,
        'confirmed' => 1,
        'shipped' => 2,
        'out_for_delivery' => 3,
        'delivered' => 4,
        'cancelled' => -1,
    ];

    $level = $orderMap[$status] ?? 0;
    $timeline = [];

    foreach ($steps as $idx => $s) {
        $done = $level >= $idx;
        $timeline[] = [
            'step' => $s['step'],
            'date' => $done ? $today : 'Pending',
            'done' => $done,
        ];
    }

    if ($status === 'cancelled') {
        $timeline[] = ['step' => 'Order Cancelled', 'date' => $today, 'done' => true];
    }

    return $timeline;
}

// ==========================================
// PUBLIC REST API ROUTES (FOR REACT STORE)
// ==========================================

$app->get('/api/health', function (Request $request, Response $response): Response {
    return jsonResponse($response, ['status' => 'ok', 'framework' => 'Slim 4', 'db' => 'MySQL', 'sse' => true]);
});

// Server-Sent Events (SSE) live stream
$app->get('/api/events', function (Request $request, Response $response): Response {
    if (session_status() === PHP_SESSION_ACTIVE) {
        session_write_close();
    }

    @ini_set('zlib.output_compression', '0');
    @set_time_limit(30);

    header('Content-Type: text/event-stream');
    header('Cache-Control: no-cache');
    header('Connection: keep-alive');
    header('Access-Control-Allow-Origin: *');
    header('X-Accel-Buffering: no');

    $lastState = EventBus::read();
    echo "event: connected\n";
    echo 'data: ' . json_encode($lastState) . "\n\n";
    if (ob_get_level() > 0) {
        @ob_flush();
    }
    flush();

    $start = time();
    while (time() - $start < 22) {
        if (connection_aborted()) {
            break;
        }

        $current = EventBus::read();
        if (($current['products_version'] ?? 0) !== ($lastState['products_version'] ?? 0)) {
            echo "event: products_updated\n";
            echo 'data: ' . json_encode($current) . "\n\n";
            if (ob_get_level() > 0) {
                @ob_flush();
            }
            flush();
        }

        if (($current['orders_version'] ?? 0) !== ($lastState['orders_version'] ?? 0)) {
            echo "event: orders_updated\n";
            echo 'data: ' . json_encode($current) . "\n\n";
            if (ob_get_level() > 0) {
                @ob_flush();
            }
            flush();
        }

        if (($current['settings_version'] ?? 0) !== ($lastState['settings_version'] ?? 0)) {
            echo "event: settings_updated\n";
            echo 'data: ' . json_encode($current) . "\n\n";
            if (ob_get_level() > 0) {
                @ob_flush();
            }
            flush();
        }

        if (($current['reviews_version'] ?? 0) !== ($lastState['reviews_version'] ?? 0)) {
            echo "event: reviews_updated\n";
            echo 'data: ' . json_encode($current) . "\n\n";
            if (ob_get_level() > 0) {
                @ob_flush();
            }
            flush();
        }

        $lastState = $current;
        sleep(1);
    }

    exit;
});

$app->get('/api/products', function (Request $request, Response $response) use ($pdo): Response {
    $rows = $pdo->query('SELECT * FROM products ORDER BY id DESC')->fetchAll();
    $products = array_map('formatProduct', $rows);
    return jsonResponse($response, ['products' => $products]);
});

$app->get('/api/products/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
    $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->execute([(int) $args['id']]);
    $row = $stmt->fetch();
    if (!$row) {
        return jsonResponse($response, ['error' => 'Product not found'], 404);
    }
    return jsonResponse($response, ['product' => formatProduct($row)]);
});

$app->get('/api/reviews', function (Request $request, Response $response) use ($pdo): Response {
    $rows = $pdo->query('SELECT * FROM reviews ORDER BY id DESC')->fetchAll();
    return jsonResponse($response, ['reviews' => $rows]);
});

$app->post('/api/reviews', function (Request $request, Response $response) use ($pdo): Response {
    $data = $request->getParsedBody() ?: json_decode((string) $request->getBody(), true) ?: [];
    $orderCode = strtoupper(trim((string) ($data['orderId'] ?? '')));
    $phone = preg_replace('/[\s\-()]/', '', trim((string) ($data['phone'] ?? '')));
    $productName = trim((string) ($data['product'] ?? ''));
    $rating = max(1, min(5, (int) ($data['rating'] ?? 5)));
    $title = trim((string) ($data['title'] ?? ''));
    $comment = trim((string) ($data['comment'] ?? ''));

    if ($orderCode === '' || $title === '' || $comment === '' || $productName === '') {
        return jsonResponse($response, ['error' => 'All review fields are required'], 400);
    }

    // Verify order exists, belongs to this phone (if provided), and is DELIVERED
    $stmt = $pdo->prepare("SELECT * FROM orders WHERE UPPER(order_code) = ? AND status = 'delivered'");
    $stmt->execute([$orderCode]);
    $order = $stmt->fetch();

    if (!$order) {
        return jsonResponse($response, ['error' => 'Only delivered orders can submit a verified review'], 403);
    }

    if ($phone !== '' && preg_replace('/[\s\-()]/', '', $order['phone']) !== $phone) {
        return jsonResponse($response, ['error' => 'Order verification failed'], 403);
    }

    $name = $order['customer_name'] ?: 'Verified Client';
    $parts = preg_split('/\s+/', trim($name));
    $avatar = strtoupper(substr($parts[0] ?? 'V', 0, 1) . substr($parts[1] ?? ($parts[0] ?? 'C'), 0, 1));

    $ins = $pdo->prepare('INSERT INTO reviews (name, avatar, rating, date, title, comment, product, helpful, order_code) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)');
    $ins->execute([$name, $avatar, $rating, date('Y-m-d'), $title, $comment, $productName, $orderCode]);

    // Update product rating & review count
    $pStmt = $pdo->prepare('UPDATE products SET reviews_count = reviews_count + 1, rating = ROUND(((rating * reviews_count) + ?) / (reviews_count + 1), 1) WHERE name = ?');
    $pStmt->execute([$rating, $productName]);

    EventBus::bump('reviews');
    EventBus::bump('products');

    return jsonResponse($response, ['success' => true], 201);
});

$app->post('/api/track-visit', function (Request $request, Response $response) use ($pdo): Response {
    $data = $request->getParsedBody() ?: json_decode((string) $request->getBody(), true) ?: [];
    $path = substr(trim((string) ($data['path'] ?? '/')), 0, 250) ?: '/';
    $serverParams = $request->getServerParams();
    $ip = $serverParams['REMOTE_ADDR'] ?? '127.0.0.1';
    $ua = $request->getHeaderLine('User-Agent') ?: 'unknown';
    $visitorHash = hash('sha256', $ip . '|' . $ua);

    $stmt = $pdo->prepare('INSERT INTO visitors (visitor_hash, page_path, visit_date) VALUES (?, ?, CURDATE())');
    $stmt->execute([$visitorHash, $path]);

    return jsonResponse($response, ['ok' => true]);
});

$app->get('/api/settings', function (Request $request, Response $response) use ($pdo): Response {
    $rows = $pdo->query('SELECT setting_key, setting_value FROM site_settings')->fetchAll();
    $settings = [];
    foreach ($rows as $r) {
        $settings[$r['setting_key']] = json_decode($r['setting_value'], true);
    }
    $coupons = $pdo->query('SELECT id, code, discount_type, discount_value, min_order FROM coupons WHERE active = 1 ORDER BY id DESC')->fetchAll();
    $settings['active_coupons'] = $coupons;
    return jsonResponse($response, ['settings' => $settings]);
});

$app->post('/api/coupons/validate', function (Request $request, Response $response) use ($pdo): Response {
    $data = $request->getParsedBody() ?: json_decode((string) $request->getBody(), true) ?: [];
    $code = strtoupper(trim((string) ($data['code'] ?? '')));
    $subtotal = (int) ($data['subtotal'] ?? 0);

    $stmt = $pdo->prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1');
    $stmt->execute([$code]);
    $coupon = $stmt->fetch();

    if (!$coupon) {
        return jsonResponse($response, ['valid' => false, 'error' => 'Invalid or expired promo code'], 404);
    }
    if ($subtotal < (int) $coupon['min_order']) {
        return jsonResponse($response, ['valid' => false, 'error' => 'Minimum order ৳' . number_format((int) $coupon['min_order']) . ' required'], 400);
    }

    $discount = $coupon['discount_type'] === 'percent'
        ? (int) round(($subtotal * (int) $coupon['discount_value']) / 100)
        : (int) $coupon['discount_value'];

    return jsonResponse($response, [
        'valid' => true,
        'code' => $coupon['code'],
        'discountType' => $coupon['discount_type'],
        'discountValue' => (int) $coupon['discount_value'],
        'discountAmount' => min($discount, $subtotal),
    ]);
});

$app->post('/api/orders', function (Request $request, Response $response) use ($pdo): Response {
    $data = $request->getParsedBody() ?: json_decode((string) $request->getBody(), true) ?: [];

    $items = $data['items'] ?? [];
    if (empty($items)) {
        return jsonResponse($response, ['error' => 'Cart items required'], 400);
    }

    $orderCode = 'SV-' . strtoupper(base_convert((string) time(), 10, 36));
    $customerName = trim(($data['firstName'] ?? '') . ' ' . ($data['lastName'] ?? '')) ?: ($data['customerName'] ?? 'Customer');
    $phone = trim((string) ($data['phone'] ?? ''));
    $email = trim((string) ($data['email'] ?? ''));
    $division = $data['division'] ?? 'Dhaka';
    $district = $data['district'] ?? 'Dhaka';
    $upazila = $data['upazila'] ?? 'Banani';
    $fullAddress = $data['fullAddress'] ?? '';
    $paymentMethod = $data['paymentMethod'] ?? 'Cash on Delivery';
    $mfsNumber = $data['mfsNumber'] ?? null;
    $trxId = $data['trxId'] ?? null;
    $deliveryFee = (int) ($data['deliveryFee'] ?? 0);
    $total = (int) ($data['total'] ?? 0);
    $estimatedDelivery = $district === 'Dhaka' ? '24–48 hours' : '2–4 business days';
    $tracking = buildTrackingForStatus('processing');

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('INSERT INTO orders (order_code, customer_name, phone, email, division, district, upazila, full_address, payment_method, mfs_number, trx_id, delivery_fee, total, status, estimated_delivery, tracking) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $orderCode, $customerName, $phone, $email,
            $division, $district, $upazila, $fullAddress,
            $paymentMethod, $mfsNumber, $trxId,
            $deliveryFee, $total, 'processing', $estimatedDelivery, json_encode($tracking)
        ]);
        $orderDbId = (int) $pdo->lastInsertId();

        $itemStmt = $pdo->prepare('INSERT INTO order_items (order_id, product_id, product_name, product_image, selected_size, selected_color, quantity, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $formattedItems = [];
        foreach ($items as $item) {
            $qty = (int) ($item['qty'] ?? $item['quantity'] ?? 1);
            $price = (int) ($item['price'] ?? 0);
            $name = (string) ($item['name'] ?? 'Product');
            $img = $item['image'] ?? null;
            $itemStmt->execute([
                $orderDbId,
                (int) ($item['id'] ?? 0),
                $name,
                $img,
                $item['selectedSize'] ?? null,
                $item['selectedColor'] ?? null,
                $qty,
                $price
            ]);
            $formattedItems[] = [
                'name' => $name,
                'qty' => $qty,
                'price' => $price,
                'image' => $img,
            ];
        }
        $pdo->commit();
        EventBus::bump('orders', $orderCode);

        return jsonResponse($response, [
            'order' => [
                'id' => $orderCode,
                'phone' => $phone,
                'customerName' => $customerName,
                'email' => $email,
                'address' => $fullAddress,
                'paymentMethod' => $paymentMethod,
                'date' => date('Y-m-d'),
                'status' => 'processing',
                'estimatedDelivery' => $estimatedDelivery,
                'total' => number_format($total),
                'items' => $formattedItems,
                'tracking' => $tracking,
            ]
        ], 201);
    } catch (\Throwable $e) {
        $pdo->rollBack();
        return jsonResponse($response, ['error' => $e->getMessage()], 500);
    }
});

$app->get('/api/orders/track', function (Request $request, Response $response) use ($pdo): Response {
    $params = $request->getQueryParams();
    $orderId = trim((string) ($params['orderId'] ?? ''));
    $phone = trim((string) ($params['phone'] ?? ''));

    if ($orderId !== '') {
        $stmt = $pdo->prepare('SELECT * FROM orders WHERE UPPER(order_code) = UPPER(?) ORDER BY id DESC');
        $stmt->execute([$orderId]);
        $rows = $stmt->fetchAll();
    } elseif ($phone !== '') {
        $normalized = preg_replace('/[\s\-()]/', '', $phone);
        $stmt = $pdo->prepare("SELECT * FROM orders WHERE REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '()', '') = ? ORDER BY id DESC");
        $stmt->execute([$normalized]);
        $rows = $stmt->fetchAll();
    } else {
        return jsonResponse($response, ['orders' => []]);
    }

    $orders = [];
    $itemStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ?');
    foreach ($rows as $row) {
        $itemStmt->execute([$row['id']]);
        $itemRows = $itemStmt->fetchAll();
        $orders[] = [
            'id' => $row['order_code'],
            'phone' => $row['phone'],
            'customerName' => $row['customer_name'],
            'date' => substr((string) $row['created_at'], 0, 10),
            'status' => $row['status'],
            'estimatedDelivery' => $row['estimated_delivery'],
            'total' => number_format((int) $row['total']),
            'items' => array_map(fn($it) => [
                'name' => $it['product_name'],
                'qty' => (int) $it['quantity'],
                'price' => (int) $it['price'],
            ], $itemRows),
            'tracking' => json_decode($row['tracking'], true) ?: [],
        ];
    }

    return jsonResponse($response, ['orders' => $orders]);
});

$app->post('/api/contacts', function (Request $request, Response $response) use ($pdo): Response {
    $data = $request->getParsedBody() ?: json_decode((string) $request->getBody(), true) ?: [];
    $stmt = $pdo->prepare('INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)');
    $stmt->execute([
        trim((string) ($data['name'] ?? '')),
        trim((string) ($data['email'] ?? '')),
        trim((string) ($data['subject'] ?? '')),
        trim((string) ($data['message'] ?? '')),
    ]);
    return jsonResponse($response, ['success' => true], 201);
});

// ==========================================
// ADMIN PANEL AUTH & ROUTES (TAILWIND UI)
// ==========================================

$requireAdmin = function (Request $request, $handler) {
    if (empty($_SESSION['admin_id'])) {
        $response = new \Slim\Psr7\Response();
        return $response->withHeader('Location', '/admin/login')->withStatus(302);
    }
    return $handler->handle($request);
};

$app->get('/', function (Request $request, Response $response): Response {
    return $response->withHeader('Location', '/admin')->withStatus(302);
});

$app->get('/admin/login', function (Request $request, Response $response) use ($renderer): Response {
    if (!empty($_SESSION['admin_id'])) {
        return $response->withHeader('Location', '/admin')->withStatus(302);
    }
    return $renderer->render($response, 'admin/login.php', ['error' => null]);
});

$app->post('/admin/login', function (Request $request, Response $response) use ($pdo, $renderer): Response {
    $data = (array) $request->getParsedBody();
    $username = trim((string) ($data['username'] ?? ''));
    $password = (string) ($data['password'] ?? '');

    $stmt = $pdo->prepare('SELECT * FROM admins WHERE username = ? AND active = 1');
    $stmt->execute([$username]);
    $admin = $stmt->fetch();

    if ($admin && password_verify($password, $admin['password_hash'])) {
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $admin['id'];
        $_SESSION['admin_name'] = $admin['name'];
        $_SESSION['admin_role'] = $admin['role'] ?? 'super_admin';
        $pdo->prepare('UPDATE admins SET last_login = NOW() WHERE id = ?')->execute([$admin['id']]);
        return $response->withHeader('Location', '/admin')->withStatus(302);
    }

    return $renderer->render($response, 'admin/login.php', ['error' => 'Invalid credentials or account disabled']);
});

$app->get('/admin/logout', function (Request $request, Response $response): Response {
    session_destroy();
    return $response->withHeader('Location', '/admin/login')->withStatus(302);
});

// Protected Admin Group
$app->group('/admin', function ($group) use ($pdo, $renderer) {
    $group->get('', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $stats = [
            'revenue' => (int) $pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled'")->fetchColumn(),
            'orders' => (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn(),
            'products' => (int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn(),
            'pending' => (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE status IN ('processing', 'confirmed')")->fetchColumn(),
            'total_views' => (int) $pdo->query('SELECT COUNT(*) FROM visitors')->fetchColumn(),
            'unique_visitors' => (int) $pdo->query('SELECT COUNT(DISTINCT visitor_hash) FROM visitors')->fetchColumn(),
            'today_views' => (int) $pdo->query('SELECT COUNT(*) FROM visitors WHERE visit_date = CURDATE()')->fetchColumn(),
            'today_unique' => (int) $pdo->query('SELECT COUNT(DISTINCT visitor_hash) FROM visitors WHERE visit_date = CURDATE()')->fetchColumn(),
        ];
        $topPages = $pdo->query('SELECT page_path, COUNT(*) AS views FROM visitors GROUP BY page_path ORDER BY views DESC LIMIT 5')->fetchAll();
        $recentOrders = $pdo->query('SELECT * FROM orders ORDER BY id DESC LIMIT 6')->fetchAll();
        return $renderer->render($response, 'admin/dashboard.php', [
            'page' => 'dashboard',
            'stats' => $stats,
            'topPages' => $topPages,
            'recentOrders' => $recentOrders,
        ]);
    });

    $group->get('/products', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $products = $pdo->query('SELECT * FROM products ORDER BY id DESC')->fetchAll();
        return $renderer->render($response, 'admin/products.php', [
            'page' => 'products',
            'products' => $products,
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->get('/products/create', function (Request $request, Response $response) use ($renderer): Response {
        return $renderer->render($response, 'admin/product_form.php', [
            'page' => 'products',
            'product' => null,
            'action' => '/admin/products/create',
        ]);
    });

    $group->post('/products/create', function (Request $request, Response $response) use ($pdo): Response {
        $data = (array) $request->getParsedBody();
        $files = $request->getUploadedFiles();

        $imagePath = trim((string) ($data['image_url'] ?? ''));
        if (!empty($files['image_file'])) {
            $uploaded = UploadHelper::saveImage($files['image_file'], __DIR__ . '/uploads');
            if ($uploaded) {
                $imagePath = $uploaded;
            }
        }
        if ($imagePath === '') {
            $imagePath = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
        }

        $sizes = array_values(array_filter(array_map('trim', explode(',', (string) ($data['sizes'] ?? 'One Size')))));
        $colors = array_values(array_filter(array_map('trim', explode(',', (string) ($data['colors'] ?? 'Black')))));

        $stmt = $pdo->prepare('INSERT INTO products (name, price, original_price, image, images, category, rating, reviews_count, description, sizes, colors, badge) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            trim((string) ($data['name'] ?? 'Untitled')),
            (int) ($data['price'] ?? 0),
            !empty($data['original_price']) ? (int) $data['original_price'] : null,
            $imagePath,
            json_encode([$imagePath]),
            trim((string) ($data['category'] ?? 'Clothing')),
            4.8,
            0,
            trim((string) ($data['description'] ?? '')),
            json_encode($sizes ?: ['One Size']),
            json_encode($colors ?: ['Default']),
            !empty($data['badge']) ? trim((string) $data['badge']) : null,
        ]);

        $_SESSION['flash'] = 'Product added successfully!';
        EventBus::bump('products');
        return $response->withHeader('Location', '/admin/products')->withStatus(302);
    });

    $group->get('/products/edit/{id}', function (Request $request, Response $response, array $args) use ($pdo, $renderer): Response {
        $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ?');
        $stmt->execute([(int) $args['id']]);
        $product = $stmt->fetch();
        if (!$product) {
            return $response->withHeader('Location', '/admin/products')->withStatus(302);
        }
        return $renderer->render($response, 'admin/product_form.php', [
            'page' => 'products',
            'product' => $product,
            'action' => '/admin/products/edit/' . $product['id'],
        ]);
    });

    $group->post('/products/edit/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $id = (int) $args['id'];
        $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) {
            return $response->withHeader('Location', '/admin/products')->withStatus(302);
        }

        $data = (array) $request->getParsedBody();
        $files = $request->getUploadedFiles();

        $imagePath = trim((string) ($data['image_url'] ?? '')) ?: $existing['image'];
        if (!empty($files['image_file'])) {
            $uploaded = UploadHelper::saveImage($files['image_file'], __DIR__ . '/uploads');
            if ($uploaded) {
                $imagePath = $uploaded;
            }
        }

        $sizes = array_values(array_filter(array_map('trim', explode(',', (string) ($data['sizes'] ?? 'One Size')))));
        $colors = array_values(array_filter(array_map('trim', explode(',', (string) ($data['colors'] ?? 'Default')))));

        $upd = $pdo->prepare('UPDATE products SET name = ?, price = ?, original_price = ?, image = ?, images = ?, category = ?, description = ?, sizes = ?, colors = ?, badge = ? WHERE id = ?');
        $upd->execute([
            trim((string) ($data['name'] ?? $existing['name'])),
            (int) ($data['price'] ?? $existing['price']),
            !empty($data['original_price']) ? (int) $data['original_price'] : null,
            $imagePath,
            json_encode([$imagePath]),
            trim((string) ($data['category'] ?? $existing['category'])),
            trim((string) ($data['description'] ?? $existing['description'])),
            json_encode($sizes ?: ['One Size']),
            json_encode($colors ?: ['Default']),
            !empty($data['badge']) ? trim((string) $data['badge']) : null,
            $id,
        ]);

        $_SESSION['flash'] = 'Product updated successfully!';
        EventBus::bump('products');
        return $response->withHeader('Location', '/admin/products')->withStatus(302);
    });

    $group->post('/products/delete/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $stmt = $pdo->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([(int) $args['id']]);
        $_SESSION['flash'] = 'Product deleted.';
        EventBus::bump('products');
        return $response->withHeader('Location', '/admin/products')->withStatus(302);
    });

    $group->get('/orders', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $orders = $pdo->query('SELECT * FROM orders ORDER BY id DESC')->fetchAll();
        $itemStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ?');
        foreach ($orders as &$ord) {
            $itemStmt->execute([$ord['id']]);
            $ord['items'] = $itemStmt->fetchAll();
        }
        return $renderer->render($response, 'admin/orders.php', [
            'page' => 'orders',
            'orders' => $orders,
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->post('/orders/{id}/status', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $id = (int) $args['id'];
        $data = (array) $request->getParsedBody();
        $status = (string) ($data['status'] ?? 'processing');
        $tracking = buildTrackingForStatus($status);

        $stmt = $pdo->prepare('UPDATE orders SET status = ?, tracking = ? WHERE id = ?');
        $stmt->execute([$status, json_encode($tracking), $id]);
        $_SESSION['flash'] = 'Order status updated to ' . strtoupper($status) . '.';
        EventBus::bump('orders');
        return $response->withHeader('Location', '/admin/orders')->withStatus(302);
    });

    $group->get('/messages', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $messages = $pdo->query('SELECT * FROM contacts ORDER BY id DESC')->fetchAll();
        return $renderer->render($response, 'admin/messages.php', [
            'page' => 'messages',
            'messages' => $messages,
        ]);
    });

    // Site Settings, Marquee, Hero Slides, Promo Banner, Footer & Contact CMS
    $group->get('/settings', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $rows = $pdo->query('SELECT setting_key, setting_value FROM site_settings')->fetchAll();
        $settings = [];
        foreach ($rows as $r) {
            $settings[$r['setting_key']] = json_decode($r['setting_value'], true);
        }
        return $renderer->render($response, 'admin/settings.php', [
            'page' => 'settings',
            'settings' => $settings,
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->post('/settings', function (Request $request, Response $response) use ($pdo): Response {
        $data = (array) $request->getParsedBody();
        $files = $request->getUploadedFiles();

        $saveSetting = $pdo->prepare('INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)');

        // 1. Marquee
        $marqueeItems = array_values(array_filter(array_map('trim', explode("\n", (string) ($data['marquee_items'] ?? '')))));
        $saveSetting->execute(['marquee', json_encode([
            'enabled' => !empty($data['marquee_enabled']),
            'items' => $marqueeItems ?: ['Complimentary delivery nationwide on orders over ৳3,000'],
        ], JSON_UNESCAPED_UNICODE)]);

        // 2. Hero Slides
        $slides = [];
        $slideCount = count((array) ($data['slide_title'] ?? []));
        for ($i = 0; $i < $slideCount; $i++) {
            $title = trim((string) ($data['slide_title'][$i] ?? ''));
            if ($title === '') continue;
            $img = trim((string) ($data['slide_image'][$i] ?? ''));
            if (!empty($files['slide_file'][$i])) {
                $uploaded = UploadHelper::saveImage($files['slide_file'][$i], __DIR__ . '/uploads');
                if ($uploaded) $img = $uploaded;
            }
            $slides[] = [
                'eyebrow' => trim((string) ($data['slide_eyebrow'][$i] ?? '')),
                'title' => $title,
                'highlight' => trim((string) ($data['slide_highlight'][$i] ?? '')),
                'desc' => trim((string) ($data['slide_desc'][$i] ?? '')),
                'image' => $img ?: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600',
                'ctaText' => trim((string) ($data['slide_cta_text'][$i] ?? 'Explore')),
                'ctaLink' => trim((string) ($data['slide_cta_link'][$i] ?? '/shop')),
            ];
        }
        $saveSetting->execute(['hero_slides', json_encode($slides, JSON_UNESCAPED_UNICODE)]);

        // 3. Promo Offer Banner
        $promoImg = trim((string) ($data['promo_image'] ?? ''));
        if (!empty($files['promo_file'])) {
            $uploaded = UploadHelper::saveImage($files['promo_file'], __DIR__ . '/uploads');
            if ($uploaded) $promoImg = $uploaded;
        }
        $saveSetting->execute(['promo_banner', json_encode([
            'enabled' => !empty($data['promo_enabled']),
            'eyebrow' => trim((string) ($data['promo_eyebrow'] ?? '')),
            'title' => trim((string) ($data['promo_title'] ?? '')),
            'highlight' => trim((string) ($data['promo_highlight'] ?? '')),
            'desc' => trim((string) ($data['promo_desc'] ?? '')),
            'image' => $promoImg ?: 'https://images.unsplash.com/photo-1483985988635-76728e1935b8?w=1000',
            'ctaText' => trim((string) ($data['promo_cta_text'] ?? 'Shop Now')),
            'ctaLink' => trim((string) ($data['promo_cta_link'] ?? '/shop')),
        ], JSON_UNESCAPED_UNICODE)]);

        // 4. Footer, Contact & Social Media
        $saveSetting->execute(['contact_footer', json_encode([
            'brandDesc' => trim((string) ($data['brand_desc'] ?? '')),
            'email1' => trim((string) ($data['email1'] ?? '')),
            'email2' => trim((string) ($data['email2'] ?? '')),
            'phone1' => trim((string) ($data['phone1'] ?? '')),
            'phone2' => trim((string) ($data['phone2'] ?? '')),
            'addressLine1' => trim((string) ($data['address_line1'] ?? '')),
            'addressLine2' => trim((string) ($data['address_line2'] ?? '')),
            'hoursLine1' => trim((string) ($data['hours_line1'] ?? '')),
            'hoursLine2' => trim((string) ($data['hours_line2'] ?? '')),
            'copyright' => trim((string) ($data['copyright'] ?? '')),
            'facebook' => trim((string) ($data['facebook'] ?? '')),
            'instagram' => trim((string) ($data['instagram'] ?? '')),
            'twitter' => trim((string) ($data['twitter'] ?? '')),
            'youtube' => trim((string) ($data['youtube'] ?? '')),
        ], JSON_UNESCAPED_UNICODE)]);

        $_SESSION['flash'] = 'Site settings updated & pushed live!';
        EventBus::bump('settings');
        return $response->withHeader('Location', '/admin/settings')->withStatus(302);
    });

    // About Page CMS
    $group->get('/about', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $raw = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'about_page'")->fetchColumn();
        $about = json_decode((string) $raw, true) ?: [];
        return $renderer->render($response, 'admin/about.php', [
            'page' => 'about',
            'about' => $about,
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->post('/about', function (Request $request, Response $response) use ($pdo): Response {
        $data = (array) $request->getParsedBody();
        $files = $request->getUploadedFiles();

        $storyImg = trim((string) ($data['story_image'] ?? ''));
        if (!empty($files['story_file'])) {
            $uploaded = UploadHelper::saveImage($files['story_file'], __DIR__ . '/uploads');
            if ($uploaded) $storyImg = $uploaded;
        }

        $stats = [];
        for ($i = 0; $i < 4; $i++) {
            $stats[] = [
                'value' => trim((string) ($data['stat_value'][$i] ?? '')),
                'label' => trim((string) ($data['stat_label'][$i] ?? '')),
            ];
        }

        $values = [];
        for ($i = 0; $i < 4; $i++) {
            $values[] = [
                'title' => trim((string) ($data['val_title'][$i] ?? '')),
                'desc' => trim((string) ($data['val_desc'][$i] ?? '')),
            ];
        }

        $team = [];
        $teamCount = count((array) ($data['team_name'] ?? []));
        for ($i = 0; $i < $teamCount; $i++) {
            $tImg = trim((string) ($data['team_image'][$i] ?? ''));
            if (!empty($files['team_file'][$i])) {
                $uploaded = UploadHelper::saveImage($files['team_file'][$i], __DIR__ . '/uploads');
                if ($uploaded) $tImg = $uploaded;
            }
            $team[] = [
                'name' => trim((string) ($data['team_name'][$i] ?? '')),
                'role' => trim((string) ($data['team_role'][$i] ?? '')),
                'image' => $tImg,
            ];
        }

        $aboutPayload = [
            'eyebrow' => trim((string) ($data['eyebrow'] ?? '')),
            'title' => trim((string) ($data['title'] ?? '')),
            'subtitle' => trim((string) ($data['subtitle'] ?? '')),
            'storyLabel' => trim((string) ($data['story_label'] ?? '')),
            'storyTitle' => trim((string) ($data['story_title'] ?? '')),
            'storyP1' => trim((string) ($data['story_p1'] ?? '')),
            'storyP2' => trim((string) ($data['story_p2'] ?? '')),
            'storyP3' => trim((string) ($data['story_p3'] ?? '')),
            'storyImage' => $storyImg,
            'stats' => $stats,
            'values' => $values,
            'team' => $team,
        ];

        $stmt = $pdo->prepare('INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)');
        $stmt->execute(['about_page', json_encode($aboutPayload, JSON_UNESCAPED_UNICODE)]);

        $_SESSION['flash'] = 'About page updated & pushed live!';
        EventBus::bump('settings');
        return $response->withHeader('Location', '/admin/about')->withStatus(302);
    });

    // Offers & Coupons Management
    $group->get('/offers', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $coupons = $pdo->query('SELECT * FROM coupons ORDER BY id DESC')->fetchAll();
        return $renderer->render($response, 'admin/offers.php', [
            'page' => 'offers',
            'coupons' => $coupons,
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->post('/offers/create', function (Request $request, Response $response) use ($pdo): Response {
        $data = (array) $request->getParsedBody();
        $code = strtoupper(trim((string) ($data['code'] ?? '')));
        if ($code !== '') {
            $stmt = $pdo->prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order, active) VALUES (?, ?, ?, ?, 1) ON DUPLICATE KEY UPDATE discount_type = VALUES(discount_type), discount_value = VALUES(discount_value), min_order = VALUES(min_order), active = 1');
            $stmt->execute([
                $code,
                ($data['discount_type'] ?? 'percent') === 'fixed' ? 'fixed' : 'percent',
                (int) ($data['discount_value'] ?? 10),
                (int) ($data['min_order'] ?? 0),
            ]);
            $_SESSION['flash'] = "Offer code {$code} saved!";
            EventBus::bump('settings');
        }
        return $response->withHeader('Location', '/admin/offers')->withStatus(302);
    });

    $group->post('/offers/toggle/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $stmt = $pdo->prepare('UPDATE coupons SET active = 1 - active WHERE id = ?');
        $stmt->execute([(int) $args['id']]);
        $_SESSION['flash'] = 'Offer status updated.';
        EventBus::bump('settings');
        return $response->withHeader('Location', '/admin/offers')->withStatus(302);
    });

    $group->post('/offers/delete/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $stmt = $pdo->prepare('DELETE FROM coupons WHERE id = ?');
        $stmt->execute([(int) $args['id']]);
        $_SESSION['flash'] = 'Offer deleted.';
        EventBus::bump('settings');
        return $response->withHeader('Location', '/admin/offers')->withStatus(302);
    });

    // Multi-Admin Users Management
    $group->get('/users', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $admins = $pdo->query('SELECT id, username, name, role, active, last_login, created_at FROM admins ORDER BY id ASC')->fetchAll();
        return $renderer->render($response, 'admin/users.php', [
            'page' => 'users',
            'admins' => $admins,
            'currentAdminId' => (int) ($_SESSION['admin_id'] ?? 0),
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->post('/users/create', function (Request $request, Response $response) use ($pdo): Response {
        $data = (array) $request->getParsedBody();
        $username = trim((string) ($data['username'] ?? ''));
        $name = trim((string) ($data['name'] ?? ''));
        $password = (string) ($data['password'] ?? '');
        $role = in_array($data['role'] ?? '', ['super_admin', 'manager', 'staff'], true) ? $data['role'] : 'manager';

        if ($username !== '' && $name !== '' && strlen($password) >= 6) {
            try {
                $stmt = $pdo->prepare('INSERT INTO admins (username, password_hash, name, role, active) VALUES (?, ?, ?, ?, 1)');
                $stmt->execute([$username, password_hash($password, PASSWORD_DEFAULT), $name, $role]);
                $_SESSION['flash'] = "Admin user '{$username}' created!";
            } catch (\Throwable $e) {
                $_SESSION['flash'] = "Username '{$username}' already exists.";
            }
        } else {
            $_SESSION['flash'] = 'Please provide username, name, and password (min 6 chars).';
        }
        return $response->withHeader('Location', '/admin/users')->withStatus(302);
    });

    $group->post('/users/toggle/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $id = (int) $args['id'];
        if ($id !== (int) ($_SESSION['admin_id'] ?? 0)) {
            $pdo->prepare('UPDATE admins SET active = 1 - active WHERE id = ?')->execute([$id]);
            $_SESSION['flash'] = 'Admin status updated.';
        }
        return $response->withHeader('Location', '/admin/users')->withStatus(302);
    });

    $group->post('/users/delete/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $id = (int) $args['id'];
        if ($id !== (int) ($_SESSION['admin_id'] ?? 0)) {
            $pdo->prepare('DELETE FROM admins WHERE id = ?')->execute([$id]);
            $_SESSION['flash'] = 'Admin user removed.';
        }
        return $response->withHeader('Location', '/admin/users')->withStatus(302);
    });

    // Sales & Accounting Module
    $group->get('/accounting', function (Request $request, Response $response) use ($pdo, $renderer): Response {
        $grossSales = (int) $pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled'")->fetchColumn();
        $deliveredRevenue = (int) $pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status = 'delivered'")->fetchColumn();
        $pendingReceivable = (int) $pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status IN ('processing', 'confirmed', 'shipped', 'out_for_delivery')")->fetchColumn();
        $cancelledTotal = (int) $pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status = 'cancelled'")->fetchColumn();
        $deliveryFees = (int) $pdo->query("SELECT COALESCE(SUM(delivery_fee), 0) FROM orders WHERE status != 'cancelled'")->fetchColumn();
        $totalExpenses = (int) $pdo->query("SELECT COALESCE(SUM(amount), 0) FROM expenses")->fetchColumn();

        $paymentBreakdown = $pdo->query("SELECT payment_method, COUNT(*) AS order_count, COALESCE(SUM(total), 0) AS sum_total FROM orders WHERE status != 'cancelled' GROUP BY payment_method ORDER BY sum_total DESC")->fetchAll();
        $topProducts = $pdo->query("SELECT oi.product_name, SUM(oi.quantity) AS units_sold, SUM(oi.quantity * oi.price) AS revenue FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status != 'cancelled' GROUP BY oi.product_name ORDER BY revenue DESC LIMIT 6")->fetchAll();
        $dailySales = $pdo->query("SELECT DATE(created_at) AS sale_date, COUNT(*) AS orders_count, COALESCE(SUM(total), 0) AS revenue FROM orders WHERE status != 'cancelled' GROUP BY DATE(created_at) ORDER BY sale_date DESC LIMIT 10")->fetchAll();
        $expenses = $pdo->query("SELECT * FROM expenses ORDER BY expense_date DESC, id DESC LIMIT 20")->fetchAll();

        return $renderer->render($response, 'admin/accounting.php', [
            'page' => 'accounting',
            'summary' => [
                'gross_sales' => $grossSales,
                'delivered_revenue' => $deliveredRevenue,
                'pending_receivable' => $pendingReceivable,
                'cancelled_total' => $cancelledTotal,
                'delivery_fees' => $deliveryFees,
                'total_expenses' => $totalExpenses,
                'net_profit' => $grossSales - $totalExpenses,
            ],
            'paymentBreakdown' => $paymentBreakdown,
            'topProducts' => $topProducts,
            'dailySales' => $dailySales,
            'expenses' => $expenses,
            'flash' => $_SESSION['flash'] ?? null,
        ]);
    });

    $group->post('/accounting/expense', function (Request $request, Response $response) use ($pdo): Response {
        $data = (array) $request->getParsedBody();
        $title = trim((string) ($data['title'] ?? ''));
        $amount = (int) ($data['amount'] ?? 0);
        if ($title !== '' && $amount > 0) {
            $stmt = $pdo->prepare('INSERT INTO expenses (title, category, amount, expense_date, note) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([
                $title,
                trim((string) ($data['category'] ?? 'Operations')),
                $amount,
                trim((string) ($data['expense_date'] ?? date('Y-m-d'))) ?: date('Y-m-d'),
                trim((string) ($data['note'] ?? '')),
            ]);
            $_SESSION['flash'] = 'Expense recorded.';
        }
        return $response->withHeader('Location', '/admin/accounting')->withStatus(302);
    });

    $group->post('/accounting/expense/delete/{id}', function (Request $request, Response $response, array $args) use ($pdo): Response {
        $pdo->prepare('DELETE FROM expenses WHERE id = ?')->execute([(int) $args['id']]);
        $_SESSION['flash'] = 'Expense deleted.';
        return $response->withHeader('Location', '/admin/accounting')->withStatus(302);
    });

    $group->get('/accounting/export.csv', function (Request $request, Response $response) use ($pdo): Response {
        $orders = $pdo->query('SELECT order_code, customer_name, phone, district, payment_method, delivery_fee, total, status, created_at FROM orders ORDER BY id DESC')->fetchAll();
        $csv = "Order ID,Customer,Phone,District,Payment Method,Delivery Fee (BDT),Total (BDT),Status,Date\n";
        foreach ($orders as $o) {
            $csv .= sprintf(
                "\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%d,%d,\"%s\",\"%s\"\n",
                $o['order_code'],
                str_replace('"', '""', $o['customer_name']),
                $o['phone'],
                $o['district'],
                $o['payment_method'],
                (int) $o['delivery_fee'],
                (int) $o['total'],
                $o['status'],
                $o['created_at']
            );
        }
        $response->getBody()->write($csv);
        return $response
            ->withHeader('Content-Type', 'text/csv; charset=UTF-8')
            ->withHeader('Content-Disposition', 'attachment; filename="shopverse-sales-ledger.csv"');
    });
})->add($requireAdmin);

$app->run();
