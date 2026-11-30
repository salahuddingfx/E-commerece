<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div>
    <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Overview</p>
    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Store &amp; Visitor Analytics</h1>
  </div>
  <a href="/admin/products/create" class="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
    + Add Product
  </a>
</div>

<!-- Store Stats Grid -->
<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Total Revenue</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-900 mt-2">৳<?= number_format($stats['revenue']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Total Orders</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-900 mt-2"><?= $stats['orders'] ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Active Products</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-900 mt-2"><?= $stats['products'] ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Pending Orders</p>
    <p class="font-mono-tech text-2xl font-bold text-amber-600 mt-2"><?= $stats['pending'] ?></p>
  </div>
</div>

<!-- Visitor Analytics Grid -->
<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
  <div class="bg-slate-900 text-white rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Today's Visitors</p>
    <p class="font-mono-tech text-2xl font-bold text-amber-300 mt-2"><?= number_format($stats['today_unique']) ?></p>
    <p class="text-[11px] text-slate-400 mt-1"><?= number_format($stats['today_views']) ?> page views today</p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Total Unique Visitors</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-900 mt-2"><?= number_format($stats['unique_visitors']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Total Page Views</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-900 mt-2"><?= number_format($stats['total_views']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Top Pages</p>
    <div class="mt-2 space-y-1">
      <?php if (empty($topPages)): ?>
        <p class="text-xs text-slate-400">No visits recorded yet</p>
      <?php else: ?>
        <?php foreach ($topPages as $tp): ?>
          <div class="flex justify-between text-xs">
            <span class="font-mono-tech text-slate-600 truncate max-w-[130px]"><?= htmlspecialchars($tp['page_path']) ?></span>
            <span class="font-mono-tech font-semibold text-slate-900"><?= (int) $tp['views'] ?></span>
          </div>
        <?php endforeach; ?>
      <?php endif; ?>
    </div>
  </div>
</div>

<!-- Recent Orders -->
<div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
  <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
    <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900">Recent Orders</h2>
    <a href="/admin/orders" class="text-xs font-semibold text-amber-600 hover:underline">Manage All →</a>
  </div>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-xs">
      <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
        <tr>
          <th class="px-6 py-3">Order ID</th>
          <th class="px-6 py-3">Customer</th>
          <th class="px-6 py-3">Location</th>
          <th class="px-6 py-3">Total</th>
          <th class="px-6 py-3">Status</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <?php foreach ($recentOrders as $ord): ?>
          <tr class="hover:bg-slate-50">
            <td class="px-6 py-4 font-mono-tech font-semibold text-slate-900"><?= htmlspecialchars($ord['order_code']) ?></td>
            <td class="px-6 py-4">
              <p class="font-medium text-slate-900"><?= htmlspecialchars($ord['customer_name']) ?></p>
              <p class="font-mono-tech text-[11px] text-slate-400"><?= htmlspecialchars($ord['phone']) ?></p>
            </td>
            <td class="px-6 py-4 text-slate-600"><?= htmlspecialchars($ord['upazila'] . ', ' . $ord['district']) ?></td>
            <td class="px-6 py-4 font-mono-tech font-semibold text-slate-900">৳<?= number_format((int) $ord['total']) ?></td>
            <td class="px-6 py-4">
              <span class="font-mono-tech px-2.5 py-1 rounded text-[10px] font-semibold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                <?= htmlspecialchars($ord['status']) ?>
              </span>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
