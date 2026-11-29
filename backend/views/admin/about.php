<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8">
  <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">About CMS</p>
  <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">About Page Content</h1>
  <p class="text-xs text-slate-500 mt-1">Edit every section of the About page and push changes live via SSE.</p>
</div>

<form method="POST" action="/admin/about" enctype="multipart/form-data" class="space-y-8 max-w-5xl">
  <!-- Header -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <h2 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">1. Page Header</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <input type="text" name="eyebrow" value="<?= htmlspecialchars($about['eyebrow'] ?? '') ?>" placeholder="Eyebrow" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="title" value="<?= htmlspecialchars($about['title'] ?? '') ?>" placeholder="Main Heading" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <textarea name="subtitle" rows="2" placeholder="Header subtitle" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"><?= htmlspecialchars($about['subtitle'] ?? '') ?></textarea>
  </section>

  <!-- Story -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <h2 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">2. Brand Story</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <input type="text" name="story_label" value="<?= htmlspecialchars($about['storyLabel'] ?? '') ?>" placeholder="Label (e.g. Established 2020)" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="text" name="story_title" value="<?= htmlspecialchars($about['storyTitle'] ?? '') ?>" placeholder="Story Heading" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <textarea name="story_p1" rows="2" placeholder="Paragraph 1" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"><?= htmlspecialchars($about['storyP1'] ?? '') ?></textarea>
    <textarea name="story_p2" rows="2" placeholder="Paragraph 2" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"><?= htmlspecialchars($about['storyP2'] ?? '') ?></textarea>
    <textarea name="story_p3" rows="2" placeholder="Paragraph 3" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"><?= htmlspecialchars($about['storyP3'] ?? '') ?></textarea>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
      <input type="text" name="story_image" value="<?= htmlspecialchars($about['storyImage'] ?? '') ?>" placeholder="Story Image URL" class="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
      <input type="file" name="story_file" accept="image/*" class="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white" />
    </div>
  </section>

  <!-- Stats -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <h2 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">3. Key Stats (4 Blocks)</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <?php foreach ($about['stats'] ?? [] as $st): ?>
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
          <input type="text" name="stat_value[]" value="<?= htmlspecialchars($st['value'] ?? '') ?>" placeholder="Value (e.g. 50K+)" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm font-mono-tech font-bold" />
          <input type="text" name="stat_label[]" value="<?= htmlspecialchars($st['label'] ?? '') ?>" placeholder="Label" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs" />
        </div>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Core Values -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <h2 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">4. Core Values (4 Blocks)</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <?php foreach ($about['values'] ?? [] as $val): ?>
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
          <input type="text" name="val_title[]" value="<?= htmlspecialchars($val['title'] ?? '') ?>" placeholder="Title" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm font-semibold" />
          <textarea name="val_desc[]" rows="2" placeholder="Description" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs"><?= htmlspecialchars($val['desc'] ?? '') ?></textarea>
        </div>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Team -->
  <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
    <h2 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">5. Leadership Team</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <?php foreach ($about['team'] ?? [] as $member): ?>
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
          <input type="text" name="team_name[]" value="<?= htmlspecialchars($member['name'] ?? '') ?>" placeholder="Name" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm font-semibold" />
          <input type="text" name="team_role[]" value="<?= htmlspecialchars($member['role'] ?? '') ?>" placeholder="Role" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs" />
          <input type="text" name="team_image[]" value="<?= htmlspecialchars($member['image'] ?? '') ?>" placeholder="Photo URL" class="w-full px-3 py-2 bg-white border border-slate-200 rounded text-xs" />
          <input type="file" name="team_file[]" accept="image/*" class="text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-slate-900 file:text-white" />
        </div>
      <?php endforeach; ?>
    </div>
  </section>

  <button type="submit" class="px-8 py-4 bg-slate-900 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold uppercase tracking-widest transition-colors shadow-sm">
    Save About Page
  </button>
</form>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
