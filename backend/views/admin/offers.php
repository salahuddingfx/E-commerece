<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8">
  <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Promotions</p>
  <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Offers &amp; Promo Coupons</h1>
  <p class="text-xs text-slate-500 mt-1">Create percentage or flat ৳ discount codes customers can apply in Cart &amp; Checkout.</p>
</div>

<div class="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl">
  <!-- Create Form -->
  <form method="POST" action="/admin/offers/create" class="bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit">
    <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">Create Offer Code</h2>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Promo Code</label>
      <input type="text" name="code" required placeholder="e.g. EID20" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech uppercase" />
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Type</label>
        <select name="discount_type" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
          <option value="percent">Percent (%)</option>
          <option value="fixed">Flat (৳ BDT)</option>
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Value</label>
        <input type="number" name="discount_value" required value="10" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech" />
      </div>
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Minimum Order (৳ BDT)</label>
      <input type="number" name="min_order" value="0" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech" />
    </div>
    <button type="submit" class="w-full py-3 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
      Save Offer
    </button>
  </form>

  <!-- Coupons List -->
  <div class="lg:col-span-2 space-y-3">
    <?php foreach ($coupons as $c): ?>
      <div class="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2.5">
            <span class="font-mono-tech text-base font-bold text-slate-900"><?= htmlspecialchars($c['code']) ?></span>
            <span class="font-mono-tech text-[10px] font-semibold uppercase px-2 py-0.5 rounded <?= $c['active'] ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200' ?>">
              <?= $c['active'] ? 'Active' : 'Paused' ?>
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">
            Discount: <strong class="font-mono-tech text-slate-900"><?= $c['discount_type'] === 'percent' ? $c['discount_value'] . '%' : '৳' . number_format((int) $c['discount_value']) ?></strong>
            · Min Order: <strong class="font-mono-tech text-slate-900">৳<?= number_format((int) $c['min_order']) ?></strong>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <form method="POST" action="/admin/offers/toggle/<?= $c['id'] ?>">
            <button type="submit" class="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-900">
              <?= $c['active'] ? 'Pause' : 'Activate' ?>
            </button>
          </form>
          <form method="POST" action="/admin/offers/delete/<?= $c['id'] ?>" onsubmit="return confirm('Delete this offer?')">
            <button type="submit" class="px-3 py-1.5 rounded border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50">
              Delete
            </button>
          </form>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</div>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
