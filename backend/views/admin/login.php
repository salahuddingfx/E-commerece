<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ShopVerse Admin — Login</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'Be Vietnam Pro', sans-serif; }
    .font-mono-tech { font-family: 'JetBrains Mono', monospace; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
    <div class="text-center mb-8">
      <div class="w-11 h-11 mx-auto mb-4 rounded-lg bg-slate-900 flex items-center justify-center">
        <span class="font-mono-tech text-sm font-bold text-amber-300">SV</span>
      </div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">ShopVerse Admin</h1>
      <p class="text-xs text-slate-500 mt-1">Sign in to manage products, uploads &amp; orders</p>
    </div>

    <?php if (!empty($error)): ?>
      <div class="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
        <?= htmlspecialchars($error) ?>
      </div>
    <?php endif; ?>

    <form method="POST" action="/admin/login" class="space-y-4">
      <div>
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Username</label>
        <input type="text" name="username" required value="admin"
          class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500" />
      </div>
      <div>
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Password</label>
        <input type="password" name="password" required placeholder="••••••••"
          class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500" />
      </div>
      <button type="submit"
        class="w-full py-3.5 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
        Sign In
      </button>
    </form>

    <div class="mt-6 pt-5 border-t border-slate-100 text-center">
      <p class="font-mono-tech text-[11px] text-slate-400">Default: admin / admin123</p>
    </div>
  </div>
</body>
</html>
