<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8">
  <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Inbox</p>
  <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Contact Messages (<?= count($messages) ?>)</h1>
</div>

<?php if (empty($messages)): ?>
  <div class="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
    No customer messages yet.
  </div>
<?php else: ?>
  <div class="space-y-4">
    <?php foreach ($messages as $m): ?>
      <div class="bg-white border border-slate-200 rounded-xl p-6">
        <div class="flex flex-wrap justify-between gap-2 mb-2">
          <h3 class="text-sm font-bold text-slate-900"><?= htmlspecialchars($m['subject']) ?></h3>
          <span class="font-mono-tech text-[11px] text-slate-400"><?= htmlspecialchars($m['created_at']) ?></span>
        </div>
        <p class="text-xs text-amber-600 font-medium mb-3">
          <?= htmlspecialchars($m['name']) ?> (<?= htmlspecialchars($m['email']) ?>)
        </p>
        <p class="text-sm text-slate-600 leading-relaxed"><?= nl2br(htmlspecialchars($m['message'])) ?></p>
      </div>
    <?php endforeach; ?>
  </div>
<?php endif; ?>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
