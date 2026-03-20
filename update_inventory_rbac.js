const fs = require('fs');

const filesToPatch = ['dashboard.html', 'checkout.html', 'return.html', 'inventory.html', 'settings.html'];

filesToPatch.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Replace restrictedPages routing logic
    content = content.replace(/'user': \['return\.html', 'inventory\.html', 'settings\.html'\],/g, "'user': ['return.html', 'settings.html'],");

    fs.writeFileSync(file, content);
    console.log('Updated RBAC in: ' + file);
});
