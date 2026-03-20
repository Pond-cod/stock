const fs=require('fs');
const files=['index.html','dashboard.html','checkout.html','inventory.html','return.html','settings.html'];
const newUrl='https://script.google.com/macros/s/AKfycbyhbOLehWu-T0vcvK2aGRf67a24hAt7xsB_oqb79AYnD1LbnzT28PlTFlCCTRAPOOTx/exec';
const regex=/const API_URL = 'https:\/\/script\.google\.com\/macros\/s\/.*\/exec';/g;

files.forEach(f=>{
    let c=fs.readFileSync(f,'utf8');
    c=c.replace(regex, `const API_URL = '${newUrl}';`);
    fs.writeFileSync(f,c);
});
console.log('Done');
