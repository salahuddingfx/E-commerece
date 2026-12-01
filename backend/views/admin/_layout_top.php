<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ShopVerse Admin — Bangladesh Store</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'Be Vietnam Pro', sans-serif; }
    .font-mono-tech { font-family: 'JetBrains Mono', monospace; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col lg:flex-row">
  <!-- Sidebar -->
  <aside class="w-full lg:w-64 bg-slate-900 text-white shrink-0 flex flex-col justify-between">
    <div>
      <div class="p-6 border-b border-slate-800 flex items-center justify-between lg:block">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-amber-400 text-slate-900 flex items-center justify-center font-mono-tech font-bold text-xs">
            SV
          </div>
          <div>
            <p class="text-sm font-bold tracking-[0.2em] uppercase">ShopVerse</p>
            <p class="font-mono-tech text-[10px] text-slate-400 uppercase tracking-widest">Admin Panel</p>
          </div>
        </div>
      </div>
      <nav class="p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
        <?php
        $navItems = [
            ['key' => 'dashboard', 'href' => '/admin', 'label' => 'Dashboard'],
            ['key' => 'products', 'href' => '/admin/products', 'label' => 'Products'],
            ['key' => 'orders', 'href' => '/admin/orders', 'label' => 'Orders'],
            ['key' => 'accounting', 'href' => '/admin/accounting', 'label' => 'Sales & Accounting'],
            ['key' => 'offers', 'href' => '/admin/offers', 'label' => 'Offers & Coupons'],
            ['key' => 'settings', 'href' => '/admin/settings', 'label' => 'Site, Hero & Footer'],
            ['key' => 'about', 'href' => '/admin/about', 'label' => 'About Page CMS'],
            ['key' => 'users', 'href' => '/admin/users', 'label' => 'Admin Users'],
            ['key' => 'messages', 'href' => '/admin/messages', 'label' => 'Messages'],
        ];
        foreach ($navItems as $item):
            $active = ($page ?? '') === $item['key'];
        ?>
          <a href="<?= $item['href'] ?>"
            class="px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors <?= $active ? 'bg-amber-400 text-slate-900' : 'text-slate-300 hover:bg-slate-800 hover:text-white' ?>">
            <?= $item['label'] ?>
          </a>
        <?php endforeach; ?>
      </nav>
    </div>

    <div class="p-4 border-t border-slate-800 hidden lg:block">
      <a href="/admin/logout" class="block px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
        Sign Out
      </a>
    </div>
  </aside>

  <!-- Main Content -->
  <main class="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full">
    <?php if (!empty($flash)): ?>
      <?php unset($_SESSION['flash']); ?>
      <div class="mb-6 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
        <?= htmlspecialchars($flash) ?>
      </div>
    <?php endif; ?>
