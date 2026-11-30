<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8">
  <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Security &amp; Access</p>
  <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Admin Users (<?= count($admins) ?>)</h1>
  <p class="text-xs text-slate-500 mt-1">Manage multiple administrators, roles, and account access.</p>
</div>

<div class="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl">
  <!-- Create Admin User Form -->
  <form method="POST" action="/admin/users/create" class="bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit">
    <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">Add Admin User</h2>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Full Name</label>
      <input type="text" name="name" required placeholder="e.g. Rafiqul Islam" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Username</label>
      <input type="text" name="username" required placeholder="e.g. rafiq_manager" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech" />
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Password (Min 6 chars)</label>
      <div class="relative">
        <input id="new-admin-pass" type="password" name="password" required minlength="6" placeholder="••••••••"
          class="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
        <button type="button" onclick="toggleAdminPass()" aria-label="Toggle password visibility"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1">
          <svg id="u-eye-open" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <svg id="u-eye-closed" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
          </svg>
        </button>
      </div>
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Role</label>
      <select name="role" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
        <option value="super_admin">Super Admin</option>
        <option value="manager">Store Manager</option>
        <option value="staff">Order Staff</option>
      </select>
    </div>
    <button type="submit" class="w-full py-3 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
      Create Admin
    </button>
  </form>

  <!-- Admin Users List -->
  <div class="lg:col-span-2 space-y-3">
    <?php foreach ($admins as $adm): ?>
      <?php $isSelf = (int) $adm['id'] === (int) $currentAdminId; ?>
      <div class="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2.5">
            <span class="text-sm font-bold text-slate-900"><?= htmlspecialchars($adm['name']) ?></span>
            <span class="font-mono-tech text-xs text-slate-500">@<?= htmlspecialchars($adm['username']) ?></span>
            <span class="font-mono-tech text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              <?= htmlspecialchars($adm['role']) ?>
            </span>
            <span class="font-mono-tech text-[10px] font-semibold uppercase px-2 py-0.5 rounded <?= $adm['active'] ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200' ?>">
              <?= $adm['active'] ? 'Active' : 'Disabled' ?>
            </span>
          </div>
          <p class="font-mono-tech text-[11px] text-slate-400 mt-1">
            Last Login: <?= $adm['last_login'] ? htmlspecialchars($adm['last_login']) : 'Never' ?>
            <?= $isSelf ? ' · (You)' : '' ?>
          </p>
        </div>

        <?php if (!$isSelf): ?>
          <div class="flex items-center gap-2">
            <form method="POST" action="/admin/users/toggle/<?= $adm['id'] ?>">
              <button type="submit" class="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-900">
                <?= $adm['active'] ? 'Disable' : 'Enable' ?>
              </button>
            </form>
            <form method="POST" action="/admin/users/delete/<?= $adm['id'] ?>" onsubmit="return confirm('Remove this admin user?')">
              <button type="submit" class="px-3 py-1.5 rounded border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50">
                Remove
              </button>
            </form>
          </div>
        <?php endif; ?>
      </div>
    <?php endforeach; ?>
  </div>
</div>

<script>
function toggleAdminPass() {
  const inp = document.getElementById('new-admin-pass');
  const open = document.getElementById('u-eye-open');
  const closed = document.getElementById('u-eye-closed');
  if (inp.type === 'password') {
    inp.type = 'text';
    open.classList.add('hidden');
    closed.classList.remove('hidden');
  } else {
    inp.type = 'password';
    open.classList.remove('hidden');
    closed.classList.add('hidden');
  }
}
</script>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
