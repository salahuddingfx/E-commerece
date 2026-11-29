<?php include __DIR__ . '/_layout_top.php'; ?>

<?php
$marquee = $settings['marquee'] ?? ['enabled' => true, 'items' => []];
$slides = $settings['hero_slides'] ?? [];
$promo = $settings['promo_banner'] ?? [];
$cf = $settings['contact_footer'] ?? [];
?>

<div class="mb-8">
  <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Live Storefront CMS</p>
  <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Site, Hero, Footer &amp; Contact</h1>
  <p class="text-xs text-slate-500 mt-1">All changes save to MySQL and push instantly to the React storefront via SSE.</p>
</div>

<form method="POST" action="/admin/settings" enctype="multipart/form-data" class="space-y-8 max-w-5xl">
  <!-- 1. Navbar Marquee -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <div class="flex items-center justify-between border-b border-slate-100 pb-4">
      <div>
        <h2 class="text-base font-bold text-slate-900">1. Top Navbar Marquee Animation</h2>
        <p class="text-xs text-slate-500">Show or hide the scrolling announcement bar and edit its items (one per line).</p>
      </div>
      <label class="inline-flex items-center gap-2 cursor-pointer">
        <input type="checkbox" name="marquee_enabled" value="1" <?= !empty($marquee['enabled']) ? 'checked' : '' ?> class="w-4 h-4 accent-slate-900" />
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-700">Enabled</span>
      </label>
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Announcement Lines (One per line)</label>
      <textarea name="marquee_items" rows="4" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500"><?= htmlspecialchars(implode("\n", $marquee['items'] ?? [])) ?></textarea>
    </div>
  </section>

  <!-- 2. Hero Slides -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
    <div class="flex items-center justify-between border-b border-slate-100 pb-4">
      <div>
        <h2 class="text-base font-bold text-slate-900">2. Hero Section Slides</h2>
        <p class="text-xs text-slate-500">Manage slides shown in the homepage hero carousel.</p>
      </div>
      <button type="button" onclick="addHeroSlide()" class="px-4 py-2 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors">
        + Add Slide
      </button>
    </div>

    <div id="hero-slides-container" class="space-y-5">
      <?php foreach ($slides as $idx => $s): ?>
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 slide-item">
          <div class="flex items-center justify-between">
            <span class="font-mono-tech text-xs font-bold text-slate-700">Slide #<?= $idx + 1 ?></span>
            <button type="button" onclick="this.closest('.slide-item').remove()" class="text-xs font-semibold text-red-600 hover:underline">Remove</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" name="slide_eyebrow[]" value="<?= htmlspecialchars($s['eyebrow'] ?? '') ?>" placeholder="Eyebrow" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
            <input type="text" name="slide_title[]" value="<?= htmlspecialchars($s['title'] ?? '') ?>" placeholder="Main Title" required class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
            <input type="text" name="slide_highlight[]" value="<?= htmlspecialchars($s['highlight'] ?? '') ?>" placeholder="Gold Highlight" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
          </div>
          <input type="text" name="slide_desc[]" value="<?= htmlspecialchars($s['desc'] ?? '') ?>" placeholder="Description" class="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" name="slide_cta_text[]" value="<?= htmlspecialchars($s['ctaText'] ?? '') ?>" placeholder="Button Text" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
            <input type="text" name="slide_cta_link[]" value="<?= htmlspecialchars($s['ctaLink'] ?? '') ?>" placeholder="Button Link (e.g. /shop)" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <input type="text" name="slide_image[]" value="<?= htmlspecialchars($s['image'] ?? '') ?>" placeholder="Image URL" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
            <input type="file" name="slide_file[]" accept="image/*" class="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white" />
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- 3. Promo / Offer Banner -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <div class="flex items-center justify-between border-b border-slate-100 pb-4">
      <div>
        <h2 class="text-base font-bold text-slate-900">3. Homepage Offer / Archive Banner</h2>
        <p class="text-xs text-slate-500">Control the featured promotional split banner on the homepage.</p>
      </div>
      <label class="inline-flex items-center gap-2 cursor-pointer">
        <input type="checkbox" name="promo_enabled" value="1" <?= !empty($promo['enabled']) ? 'checked' : '' ?> class="w-4 h-4 accent-slate-900" />
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-700">Enabled</span>
      </label>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <input type="text" name="promo_eyebrow" value="<?= htmlspecialchars($promo['eyebrow'] ?? '') ?>" placeholder="Eyebrow" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="promo_title" value="<?= htmlspecialchars($promo['title'] ?? '') ?>" placeholder="Title" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="promo_highlight" value="<?= htmlspecialchars($promo['highlight'] ?? '') ?>" placeholder="Gold Highlight" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <textarea name="promo_desc" rows="2" placeholder="Offer description" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"><?= htmlspecialchars($promo['desc'] ?? '') ?></textarea>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <input type="text" name="promo_cta_text" value="<?= htmlspecialchars($promo['ctaText'] ?? '') ?>" placeholder="Button Text" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="promo_cta_link" value="<?= htmlspecialchars($promo['ctaLink'] ?? '') ?>" placeholder="Button Link" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
      <input type="text" name="promo_image" value="<?= htmlspecialchars($promo['image'] ?? '') ?>" placeholder="Image URL" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="file" name="promo_file" accept="image/*" class="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white" />
    </div>
  </section>

  <!-- 4. Footer, Contact Details & Social Media -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <div class="border-b border-slate-100 pb-4">
      <h2 class="text-base font-bold text-slate-900">4. Footer, Contact Details &amp; Social Media</h2>
      <p class="text-xs text-slate-500">Syncs directly to both the Footer and the Contact Us page.</p>
    </div>
    <textarea name="brand_desc" rows="2" placeholder="Footer brand description" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"><?= htmlspecialchars($cf['brandDesc'] ?? '') ?></textarea>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <input type="text" name="email1" value="<?= htmlspecialchars($cf['email1'] ?? '') ?>" placeholder="Primary Email" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="email2" value="<?= htmlspecialchars($cf['email2'] ?? '') ?>" placeholder="Secondary Email" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="phone1" value="<?= htmlspecialchars($cf['phone1'] ?? '') ?>" placeholder="Primary Phone" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="phone2" value="<?= htmlspecialchars($cf['phone2'] ?? '') ?>" placeholder="Support Hours Subtitle" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="address_line1" value="<?= htmlspecialchars($cf['addressLine1'] ?? '') ?>" placeholder="Address Line 1" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="address_line2" value="<?= htmlspecialchars($cf['addressLine2'] ?? '') ?>" placeholder="Address Line 2" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="hours_line1" value="<?= htmlspecialchars($cf['hoursLine1'] ?? '') ?>" placeholder="Business Hours 1" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="hours_line2" value="<?= htmlspecialchars($cf['hoursLine2'] ?? '') ?>" placeholder="Business Hours 2" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <input type="text" name="copyright" value="<?= htmlspecialchars($cf['copyright'] ?? '') ?>" placeholder="Copyright text" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
      <input type="text" name="facebook" value="<?= htmlspecialchars($cf['facebook'] ?? '') ?>" placeholder="Facebook URL (leave empty to hide)" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="instagram" value="<?= htmlspecialchars($cf['instagram'] ?? '') ?>" placeholder="Instagram URL (leave empty to hide)" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="twitter" value="<?= htmlspecialchars($cf['twitter'] ?? '') ?>" placeholder="Twitter / X URL (leave empty to hide)" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="youtube" value="<?= htmlspecialchars($cf['youtube'] ?? '') ?>" placeholder="YouTube URL (leave empty to hide)" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
  </section>

  <button type="submit" class="px-8 py-4 bg-slate-900 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold uppercase tracking-widest transition-colors shadow-sm">
    Save &amp; Publish Live
  </button>
</form>

<script>
function addHeroSlide() {
  const container = document.getElementById('hero-slides-container');
  const idx = container.children.length + 1;
  const html = `
    <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 slide-item">
      <div class="flex items-center justify-between">
        <span class="font-mono-tech text-xs font-bold text-slate-700">New Slide #${idx}</span>
        <button type="button" onclick="this.closest('.slide-item').remove()" class="text-xs font-semibold text-red-600 hover:underline">Remove</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input type="text" name="slide_eyebrow[]" placeholder="Eyebrow" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
        <input type="text" name="slide_title[]" placeholder="Main Title" required class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
        <input type="text" name="slide_highlight[]" placeholder="Gold Highlight" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
      </div>
      <input type="text" name="slide_desc[]" placeholder="Description" class="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" name="slide_cta_text[]" value="Shop Now" placeholder="Button Text" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
        <input type="text" name="slide_cta_link[]" value="/shop" placeholder="Button Link" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <input type="text" name="slide_image[]" placeholder="Image URL" class="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
        <input type="file" name="slide_file[]" accept="image/*" class="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white" />
      </div>
    </div>`;
  container.insertAdjacentHTML('beforeend', html);
}
</script>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
