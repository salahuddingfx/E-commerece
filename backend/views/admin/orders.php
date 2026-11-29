<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8">
  <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Fulfillment</p>
  <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Orders (<?= count($orders) ?>)</h1>
</div>

<div class="space-y-4">
  <?php foreach ($orders as $ord): ?>
    <div class="bg-white border border-slate-200 rounded-xl p-6">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div class="flex items-center gap-3">
            <span class="font-mono-tech text-base font-bold text-slate-900"><?= htmlspecialchars($ord['order_code']) ?></span>
            <span class="font-mono-tech px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-50 text-amber-700 border border-amber-200">
              <?= htmlspecialchars($ord['status']) ?>
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">
            <?= htmlspecialchars($ord['customer_name']) ?> ·
            <span class="font-mono-tech text-slate-700"><?= htmlspecialchars($ord['phone']) ?></span> ·
            <?= htmlspecialchars($ord['payment_method']) ?>
          </p>
          <p class="text-xs text-slate-500 mt-0.5">
            <?= htmlspecialchars($ord['full_address']) ?>
          </p>
        </div>

        <form method="POST" action="/admin/orders/<?= $ord['id'] ?>/status" class="flex items-center gap-2">
          <select name="status" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold">
            <?php foreach (['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as $st): ?>
              <option value="<?= $st ?>" <?= $ord['status'] === $st ? 'selected' : '' ?>>
                <?= ucwords(str_replace('_', ' ', $st)) ?>
              </option>
            <?php endforeach; ?>
          </select>
          <button type="submit" class="px-4 py-2 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors">
            Update
          </button>
        </form>
      </div>

      <div class="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div class="space-y-1">
          <?php foreach ($ord['items'] as $it): ?>
            <p class="text-slate-600">
              <span class="font-medium text-slate-900"><?= htmlspecialchars($it['product_name']) ?></span>
              × <?= (int) $it['quantity'] ?>
              <?php if ($it['selected_size']): ?> (<?= htmlspecialchars($it['selected_size']) ?>)<?php endif; ?>
            </p>
          <?php endforeach; ?>
        </div>
        <p class="font-mono-tech text-sm font-bold text-slate-900">
          Total: ৳<?= number_format((int) $ord['total']) ?>
        </p>
      </div>
    </div>
  <?php endforeach; ?>
</div>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
