const url = 'https://script.google.com/macros/s/AKfycbyhbOLehWu-T0vcvK2aGRf67a24hAt7xsB_oqb79AYnD1LbnzT28PlTFlCCTRAPOOTx/exec';

fetch(url, {
    method: 'POST',
    body: JSON.stringify({ action: 'login', room: 'MAIN-ROOM', username: 'admin', password: 'admin123' })
})
.then(res => res.json())
.then(data => console.log('Response:', data))
.catch(err => console.error('Fetch Error:', err));
