// Populate the mega menu with product lists and hover previews
document.addEventListener('DOMContentLoaded', function(){
  const categoryMap = {
    'Wire Harness Solutions': ['heavy-duty-nylon-cable-tie','releasable-velcro-tie','heat-resistant-ties'],
    'Cable Management': ['velcro-cable-wrap','desk-cable-organizer'],
    'Heat shrink tubing': ['polyolefin-heat-shrink','adhesive-lined-heat-shrink'],
    'Wire conduits': ['rigid-conduit','flexible-corrugated-conduit'],
    'Sleeving': ['braided-sleeving','high-temperature-sleeve','expandable-sleeve'],
    'Connectors': ['sealed-automotive-connector','multi-pin-modular-connector']
  };

  function buildMenu(products){
    const menus = document.querySelectorAll('.mega-menu');
    if (!menus.length) return;

    menus.forEach(menu => {
      // build columns for categories
      const row = document.createElement('div');
      row.className = 'row';

      const leftCol = document.createElement('div');
      leftCol.className = 'col-md-8 mega-list-col';

      const rightCol = document.createElement('div');
      rightCol.className = 'col-md-4 mega-preview-col';

      // Create category columns inside leftCol
      const catCols = document.createElement('div');
      catCols.className = 'row';

      const keys = Object.keys(categoryMap);
      const chunkSize = Math.ceil(keys.length / 3);
      for (let c = 0; c < 3; c++){
        const col = document.createElement('div');
        col.className = 'col-md-4';
        const start = c * chunkSize;
        const slice = keys.slice(start, start + chunkSize);
        slice.forEach(catName => {
          const heading = document.createElement('h6');
          heading.textContent = catName;
          col.appendChild(heading);

          categoryMap[catName].forEach(slug => {
            const p = products.find(x => x.slug === slug);
            if (!p) return;
            const a = document.createElement('a');
            a.href = 'product-detail.html?product=' + encodeURIComponent(p.slug);
            a.dataset.slug = p.slug;
            a.className = 'mega-item';
            a.innerHTML = '<span class="mega-item-title">' + p.title + '</span>';
            a.addEventListener('mouseenter', () => showPreview(p, rightCol));
            a.addEventListener('pointerenter', () => showPreview(p, rightCol));
            a.addEventListener('focus', () => showPreview(p, rightCol));
            a.addEventListener('mousedown', (e) => { if (e.button === 0) showPreview(p, rightCol); });
            a.addEventListener('touchstart', () => showPreview(p, rightCol));
            col.appendChild(a);
          });
        });
        catCols.appendChild(col);
      }

      leftCol.appendChild(catCols);

      // initial preview box
      const preview = document.createElement('div');
      preview.className = 'mega-preview';
      preview.innerHTML = '<div class="preview-inner"><em>Hover a product to preview details</em></div>';
      rightCol.appendChild(preview);

      row.appendChild(leftCol);
      row.appendChild(rightCol);

      // replace existing content
      menu.innerHTML = '';
      menu.appendChild(row);
    });
  }

  function showPreview(product, rightCol){
    if (!product) return;
    const preview = rightCol.querySelector('.mega-preview');
    if (!preview) return;
    preview.innerHTML = '';

    const img = document.createElement('img');
    img.src = product.image || 'images/product1.jpg';
    img.alt = product.title;
    img.className = 'img-fluid preview-img';

    const title = document.createElement('h5');
    title.textContent = product.title;

    const desc = document.createElement('p');
    desc.textContent = product.description || '';

    const link = document.createElement('a');
    link.href = 'product-detail.html?product=' + encodeURIComponent(product.slug);
    link.className = 'btn btn-sm btn-primary mt-2';
    link.textContent = 'View product details →';

    preview.appendChild(img);
    const content = document.createElement('div');
    content.className = 'preview-content';
    content.appendChild(title);
    content.appendChild(desc);
    content.appendChild(link);
    preview.appendChild(content);
  }

  fetch('data/products.json')
    .then(r => r.ok ? r.json() : Promise.reject('no data'))
    .then(list => buildMenu(list))
    .catch(() => {
      // silently ignore
    });
});