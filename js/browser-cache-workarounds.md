# browser-cache-workarounds.js

Handling browser cache issues without direct API access.

**Features:**
- Page reload with cache busting
- Resource versioning
- Web storage clearing
- Service worker integration

**Usage:**
```html
<script src="browser-cache-workarounds.js"></script>
<script>
// Force reload with cache busting
CacheBusting.reloadPage();

// Clear local storage
CacheBusting.clearWebStorage();
</script>
```

📚 **Best Practices**
- Use cache busting for critical updates
- Inform users before clearing their data
- Always test in development first
- Consider server-side cache headers

**Example**

```html
<!-- example-usage.html -->
<!DOCTYPE html>
<html>
<head>
    <title>Cache Busting Example</title>
</head>
<body>
    <h1>Cache Management Demo</h1>
    
    <button id="soft-reload">Soft Reload</button>
    <button id="hard-reload">Hard Reload</button>
    <button id="clear-storage">Clear Local Storage</button>
    
    <script src="../js/browser-cache-workarounds.js"></script>
    <script>
        document.getElementById('soft-reload').addEventListener('click', () => {
            CacheBusting.reloadPage();
        });
        
        document.getElementById('hard-reload').addEventListener('click', () => {
            CacheBusting.hardReload();
        });
        
        document.getElementById('clear-storage').addEventListener('click', () => {
            CacheBusting.clearWebStorage();
            alert('Local storage cleared!');
        });
    </script>
</body>
</html>
```
