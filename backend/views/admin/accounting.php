<?php include __DIR__ . '/_layout_top.php'; ?>

<div class="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div>
    <p class="font-mono-tech text-[11px] uppercase tracking-widest text-amber-600 font-semibold">Finance</p>
    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Sales &amp; Accounting</h1>
  </div>
  <a href="/admin/accounting/export.csv" class="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
    Export Sales CSV
  </a>
</div>

<!-- Financial KPI Cards -->
<div class="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Gross Sales (Active Orders)</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-900 mt-2">৳<?= number_format($summary['gross_sales']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Collected (Delivered)</p>
    <p class="font-mono-tech text-2xl font-bold text-emerald-700 mt-2">৳<?= number_format($summary['delivered_revenue']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">In-Transit Receivable</p>
    <p class="font-mono-tech text-2xl font-bold text-amber-600 mt-2">৳<?= number_format($summary['pending_receivable']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Total Expenses</p>
    <p class="font-mono-tech text-2xl font-bold text-red-600 mt-2">৳<?= number_format($summary['total_expenses']) ?></p>
  </div>
  <div class="bg-slate-900 text-white rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Net Profit (Gross - Expenses)</p>
    <p class="font-mono-tech text-2xl font-bold text-amber-300 mt-2">৳<?= number_format($summary['net_profit']) ?></p>
  </div>
  <div class="bg-white border border-slate-200 rounded-xl p-5">
    <p class="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">Cancelled Value</p>
    <p class="font-mono-tech text-2xl font-bold text-slate-500 mt-2">৳<?= number_format($summary['cancelled_total']) ?></p>
  </div>
</div>

<!-- Payment Breakdown + Top Products -->
<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
  <div class="bg-white border border-slate-200 rounded-xl p-6">
    <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4">Payment Method Breakdown</h2>
    <div class="space-y-3">
      <?php foreach ($paymentBreakdown as $pm): ?>
        <div class="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
          <div>
            <p class="text-sm font-semibold text-slate-900"><?= htmlspecialchars($pm['payment_method']) ?></p>
            <p class="font-mono-tech text-[11px] text-slate-500"><?= (int) $pm['order_count'] ?> orders</p>
          </div>
          <span class="font-mono-tech text-sm font-bold text-slate-900">৳<?= number_format((int) $pm['sum_total']) ?></span>
        </div>
      <?php endforeach; ?>
    </div>
  </div>

  <div class="bg-white border border-slate-200 rounded-xl p-6">
    <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4">Top Selling Products</h2>
    <div class="space-y-3">
      <?php foreach ($topProducts as $tp): ?>
        <div class="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
          <div>
            <p class="text-sm font-semibold text-slate-900"><?= htmlspecialchars($tp['product_name']) ?></p>
            <p class="font-mono-tech text-[11px] text-slate-500"><?= (int) $tp['units_sold'] ?> units sold</p>
          </div>
          <span class="font-mono-tech text-sm font-bold text-slate-900">৳<?= number_format((int) $tp['revenue']) ?></span>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</div>

<!-- Daily Sales + Expense Tracker -->
<div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
  <!-- Add Expense Form -->
  <form method="POST" action="/admin/accounting/expense" class="bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit">
    <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">Record Expense</h2>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Title</label>
      <input type="text" name="title" required placeholder="e.g. Pathao Courier Settlement" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
        <select name="category" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
          <option value="Courier & Delivery">Courier &amp; Delivery</option>
          <option value="Stock Purchase">Stock Purchase</option>
          <option value="Marketing & Ads">Marketing &amp; Ads</option>
          <option value="Packaging">Packaging</option>
          <option value="Operations">Operations</option>
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Amount (৳)</label>
        <input type="number" name="amount" required min="1" placeholder="500" class="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech" />
      </div>
    </div>
    <div>
      <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Date</label>
      <input type="date" name="expense_date" value="<?= date('Y-m-d') ?>" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tech" />
    </div>
    <input type="text" name="note" placeholder="Optional note" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
    <button type="submit" class="w-full py-3 bg-slate-900 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors">
      Add Expense
    </button>
  </form>

  <!-- Expense Ledger & Daily Sales -->
  <div class="lg:col-span-2 space-y-6">
    <!-- Daily Sales -->
    <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200">
        <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900">Daily Sales Ledger</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-6 py-3">Date</th>
              <th class="px-6 py-3">Orders</th>
              <th class="px-6 py-3 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <?php foreach ($dailySales as $ds): ?>
              <tr>
                <td class="px-6 py-3 font-mono-tech text-slate-900"><?= htmlspecialchars($ds['sale_date']) ?></td>
                <td class="px-6 py-3 font-mono-tech text-slate-600"><?= (int) $ds['orders_count'] ?></td>
                <td class="px-6 py-3 font-mono-tech font-bold text-slate-900 text-right">৳<?= number_format((int) $ds['revenue']) ?></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Expenses List -->
    <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200">
        <h2 class="text-sm font-bold uppercase tracking-wider text-slate-900">Expense Ledger</h2>
      </div>
      <?php if (empty($expenses)): ?>
        <p class="p-6 text-xs text-slate-400">No expenses recorded yet.</p>
      <?php else: ?>
        <div class="divide-y divide-slate-100">
          <?php foreach ($expenses as $ex): ?>
            <div class="px-6 py-3.5 flex items-center justify-between gap-4 text-xs">
              <div>
                <p class="font-semibold text-slate-900"><?= htmlspecialchars($ex['title']) ?></p>
                <p class="text-slate-400 font-mono-tech text-[11px]"><?= htmlspecialchars($ex['category']) ?> · <?= htmlspecialchars($ex['expense_date']) ?></p>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-mono-tech font-bold text-red-600">-৳<?= number_format((int) $ex['amount']) ?></span>
                <form method="POST" action="/admin/accounting/expense/delete/<?= $ex['id'] ?>">
                  <button type="submit" class="text-red-500 hover:underline font-semibold">Delete</button>
                </form>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
  </div>
</div>

<?php include __DIR__ . '/_layout_bottom.php'; ?>
