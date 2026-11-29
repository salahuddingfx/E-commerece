  </main>
  <script>
    (function() {
      if (typeof EventSource === 'undefined') return;
      const es = new EventSource('/api/events');
      es.addEventListener('orders_updated', function() {
        const path = window.location.pathname;
        if (path === '/admin' || path === '/admin/orders') {
          window.location.reload();
        }
      });
    })();
  </script>
</body>
</html>
