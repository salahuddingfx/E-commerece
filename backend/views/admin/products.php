<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div>
    <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Catalogue</p>
    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Products (<?= count($products) ?>)</h1>
  </div>
  <a href="/admin/products/create" class="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
    + Add Product
  </a>
</div>

<div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left text-xs">
      <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
        <tr>
          <th class="px-6 py-3">Product</th>
          <th class="px-6 py-3">Category</th>
          <th class="px-6 py-3">Price</th>
          <th class="px-6 py-3">Badge</th>
          <th class="px-6 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <?php foreach ($products as $p): ?>
          <tr class="hover:bg-slate-50">
            <td class="px-6 py-3.5 flex items-center gap-3">
              <img src="<?= htmlspecialchars($p['image']) ?>" alt="" class="w-11 h-12 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0" />
              <div>
                <p class="font-semibold text-slate-900 text-sm"><?= htmlspecialchars($p['name']) ?></p>
                <p class="font-mono-tech text-[10px] text-slate-400">ID #<?= $p['id'] ?></p>
              </div>
            </td>
            <td class="px-6 py-3.5 text-slate-600"><?= htmlspecialchars($p['category']) ?></td>
            <td class="px-6 py-3.5 font-mono-tech font-semibold text-slate-900">
              ৳<?= number_format((int) $p['price']) ?>
              <?php if ($p['original_price']): ?>
                <span class="text-[11px] text-slate-400 line-through ml-1">৳<?= number_format((int) $p['original_price']) ?></span>
              <?php endif; ?>
            </td>
            <td class="px-6 py-3.5">
              <?php if ($p['badge']): ?>
                <span class="font-mono-tech px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                  <?= htmlspecialchars($p['badge']) ?>
                </span>
              <?php else: ?>
                <span class="text-slate-300">—</span>
              <?php endif; ?>
            </td>
            <td class="px-6 py-3.5 text-right whitespace-nowrap">
              <a href="/admin/products/edit/<?= $p['id'] ?>" class="inline-block px-3 py-1.5 rounded border border-slate-200 text-slate-700 hover:border-slate-900 font-semibold mr-1.5">
                Edit
              </a>
              <form method="POST" action="/admin/products/delete/<?= $p['id'] ?>" class="inline" onsubmit="return confirm('Delete this product?')">
                <button type="submit" class="px-3 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 font-semibold">
                  Delete
                </button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
