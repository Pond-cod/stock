const fs = require('fs');
const path = require('path');

const rbacScript = `
        const userStr = sessionStorage.getItem('user');
        if (!userStr) window.location.href = 'index.html';
        const currentUser = JSON.parse(userStr);
        const userRole = (currentUser.role || 'user').toLowerCase();

        // RBAC Route Protection
        const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
        const restrictedPages = {
            'user': ['return.html', 'inventory.html', 'settings.html'],
            'approver': ['settings.html'],
            'inventory manager': ['settings.html']
        };
        if (restrictedPages[userRole] && restrictedPages[userRole].includes(currentPage)) {
            window.location.href = 'dashboard.html';
        }

        // Setup Header UI
        document.getElementById('navUsername').innerText = (currentUser.username || 'USER').toUpperCase();
        const navRole = document.getElementById('navRole');
        navRole.innerText = userRole.toUpperCase();
        navRole.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full text-white'; 
        if (userRole === 'admin') navRole.classList.add('bg-purple-500');
        else if (userRole === 'inventory manager') navRole.classList.add('bg-cyan-500');
        else if (userRole === 'approver') navRole.classList.add('bg-orange-500');
        else navRole.classList.add('bg-blue-500'); 
        
        // Hide Navigation Tabs
        const navLinks = document.querySelectorAll('nav a');
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (restrictedPages[userRole] && restrictedPages[userRole].includes(href)) {
                link.style.display = 'none';
            }
        });

        function logout() { sessionStorage.removeItem('user'); window.location.href = 'index.html'; }
`;

const filesToPatch = ['dashboard.html', 'checkout.html', 'return.html', 'inventory.html', 'settings.html'];

filesToPatch.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Remove old auth logic and insert new RBAC logic
    // We target the block from sessionStorage to logout() inclusive
    const scriptStartRegex = /const userStr(?:[\s\S]*?)function logout\(\) \{[\s\S]*?\}/;
    const fallbackStartRegex = /let userStr(?:[\s\S]*?)function logout\(\) \{[\s\S]*?\}/;
    
    if (scriptStartRegex.test(content)) {
        content = content.replace(scriptStartRegex, rbacScript);
    } else if (fallbackStartRegex.test(content)) {
        content = content.replace(fallbackStartRegex, rbacScript);
    }

    // Specific Checkout Logic
    if (file === 'checkout.html') {
        const actionBtnRegex = /let actionButtons = '';\s*\/\/\s*Render action buttons[\s\S]*?actionButtons = `([\s\S]*?)`;/;
        if(actionBtnRegex.test(content)) {
            content = content.replace(actionBtnRegex, `let actionButtons = '';
                if(userRole !== 'user') {
                    actionButtons = \`$1\`;
                }`);
        }
        // Change user object references in checkout.html
        content = content.replace(/tx\.user \|\| tx\.requester/g, "tx.user || tx.requester");
        content = content.replace(/document\.getElementById\('requester'\)\.value\s*=\s*user\.username;/g, "document.getElementById('requester').value = currentUser.username;");
    }

    // Specific Inventory Logic
    if (file === 'inventory.html') {
        content = content.replace(/if\s*\(user\.role\.toLowerCase\(\)\s*!==\s*'admin'\)\s*\{/g, "if (userRole === 'user') {");
        content = content.replace(/\$\{user\.role\s*!==\s*'admin'\s*\?\s*'disabled'\s*:\s*''\}/g, "${userRole === 'user' ? 'disabled' : ''}");
    }

    // Specific Return Logic
    if (file === 'return.html') {
       // Just update role references if any
    }

    // Specific Settings Logic
    if (file === 'settings.html') {
        // Remove the extra auth check we had in settings if any
        content = content.replace(/const currentUser = JSON\.parse.*?if \(currentUser\.role.*?logout.*?\}\}/s, "/* unified rbac injected */");
    }

    fs.writeFileSync(file, content);
    console.log('Patched: ' + file);
});
