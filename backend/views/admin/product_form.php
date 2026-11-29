<?php include __DIR__ . '/_layout_top.php'; ?>

<?php
$isEdit = !empty($product);
$sizesStr = $isEdit ? implode(', ', json_decode($product['sizes'] ?? '[]', true) ?: []) : 'S, M, L, XL';
$colorsStr = $isEdit ? implode(', ', json_decode($product['colors'] ?? '[]', true) ?: []) : 'Black, White';
?>

<div class="mb-8 flex items-center justify-between">
  <div>
    <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Catalogue</p>
    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1"><?= $isEdit ? 'Edit Product' : 'Add New Product' ?></h1>
  </div>
  <a href="/admin/products" class="text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-900">← Back to Products</a>
</div>

<form method="POST" action="<?= htmlspecialchars($action) ?>" enctype="multipart/form-data" class="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl space-y-5">
  <div>
    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Product Name</label>
    <input type="text" name="name" required value="<?= htmlspecialchars($product['name'] ?? '') ?>"
      class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500" />
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Price (৳ BDT)</label>
      <input type="number" name="price" required value="<?= htmlspecialchars((string) ($product['price'] ?? '')) ?>"
        class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech focus:outline-none focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Original Price (Optional)</label>
      <input type="number" name="original_price" value="<?= htmlspecialchars((string) ($product['original_price'] ?? '')) ?>"
        class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech focus:outline-none focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
      <select name="category" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500">
        <?php foreach (['Clothing', 'Footwear', 'Accessories', 'Electronics', 'Bags', 'Home & Living'] as $cat): ?>
          <option value="<?= $cat ?>" <?= ($product['category'] ?? '') === $cat ? 'selected' : '' ?>><?= $cat ?></option>
        <?php endforeach; ?>
      </select>
    </div>
  </div>

  <!-- Local Server File Upload + URL Fallback -->
  <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-700">
      Product Image (Local Server Upload)
    </label>
    <?php if ($isEdit && !empty($product['image'])): ?>
      <div class="flex items-center gap-3">
        <img src="<?= htmlspecialchars($product['image']) ?>" alt="" class="w-16 h-16 rounded-lg object-cover border border-slate-200" />
        <span class="font-mono-tech text-[11px] text-slate-500 break-all"><?= htmlspecialchars($product['image']) ?></span>
      </div>
    <?php endif; ?>
    <input type="file" name="image_file" accept="image/*"
      class="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-amber-600 cursor-pointer" />
    <p class="text-[11px] text-slate-400">Uploaded images are saved directly on your server in <code class="font-mono-tech">/uploads/</code>.</p>
    <div>
      <label class="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Or Image URL (Fallback)</label>
      <input type="text" name="image_url" value="<?= htmlspecialchars($product['image'] ?? '') ?>" placeholder="https://..."
        class="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-amber-500" />
    </div>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Sizes (comma separated)</label>
      <input type="text" name="sizes" value="<?= htmlspecialchars($sizesStr) ?>"
        class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Colors (comma separated)</label>
      <input type="text" name="colors" value="<?= htmlspecialchars($colorsStr) ?>"
        class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Badge</label>
      <select name="badge" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500">
        <option value="">None</option>
        <?php foreach (['Sale', 'New', 'Bestseller', 'Eco', 'Popular'] as $b): ?>
          <option value="<?= $b ?>" <?= ($product['badge'] ?? '') === $b ? 'selected' : '' ?>><?= $b ?></option>
        <?php endforeach; ?>
      </select>
    </div>
  </div>

  <div>
    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</label>
    <textarea name="description" rows="4" required
      class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500"><?= htmlspecialchars($product['description'] ?? '') ?></textarea>
  </div>

  <button type="submit" class="px-8 py-3.5 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
    <?= $isEdit ? 'Save Changes' : 'Create Product' ?>
  </button>
</form>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
