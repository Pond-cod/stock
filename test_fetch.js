const url = 'https://script.google.com/macros/s/AKfycbyhbOLehWu-T0vcvK2aGRf67a24hAt7xsB_oqb79AYnD1LbnzT28PlTFlCCTRAPOOTx/exec';

fetch(url, {
    method: 'POST',
    body: JSON.stringify({ action: 'getUsers' })
})
.then(res => res.text())
.then(text => console.log('Response:', text))
.catch(err => console.error('Fetch Error:', err));
