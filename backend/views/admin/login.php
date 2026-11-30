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
      <p class="text-xs text-slate-500 mt-1">Sign in to manage products, visitors &amp; orders</p>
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
        <div class="relative">
          <input id="login-password" type="password" name="password" required placeholder="••••••••"
            class="w-full pl-4 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-amber-500" />
          <button type="button" onclick="togglePass('login-password', 'eye-open', 'eye-closed')" aria-label="Toggle password visibility"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1">
            <svg id="eye-open" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <svg id="eye-closed" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          </button>
        </div>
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

  <script>
    function togglePass(inputId, openId, closedId) {
      const inp = document.getElementById(inputId);
      const open = document.getElementById(openId);
      const closed = document.getElementById(closedId);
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
</body>
</html>
