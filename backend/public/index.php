<?php

declare(strict_types=1);

use App\Database;
use App\EventBus;
use App\Seeder;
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

    $stmt = $pdo->prepare('SELECT * FROM admins WHERE username = ?');
    $stmt->execute([$username]);
    $admin = $stmt->fetch();

    if ($admin && password_verify($password, $admin['password_hash'])) {
        $_SESSION['admin_id'] = $admin['id'];
        $_SESSION['admin_name'] = $admin['name'];
        return $response->withHeader('Location', '/admin')->withStatus(302);
    }

    return $renderer->render($response, 'admin/login.php', ['error' => 'Invalid username or password']);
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
        ];
        $recentOrders = $pdo->query('SELECT * FROM orders ORDER BY id DESC LIMIT 6')->fetchAll();
        return $renderer->render($response, 'admin/dashboard.php', [
            'page' => 'dashboard',
            'stats' => $stats,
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
})->add($requireAdmin);

$app->run();
