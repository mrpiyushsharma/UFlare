// Mega Menu with improved responsive support and smooth transitions
document.addEventListener('DOMContentLoaded', function() {
  const categoryMap = {
    'Cable Ties': ['metal-detectable-cable-ties', 'releasable-velcro-tie', 'heat-resistant-ties'],
    'Cable Management': ['printers-cable-markers', 'cable-cleat-organizer'],
    'Heat Shrink Tubing': ['polyolefin-heat-shrink', 'adhesive-lined-heat-shrink', 'heat-shrinkable-moulded-shapes'],
    'Wire Conduits': ['wire-harness-solution', 'flexible-corrugated-conduit'],
    'Braided Sleeving': ['braided-sleeving', 'silicone-coated-fiberglass-fire-sleeve', 'expandable-sleeve'],
    'Connectors': ['multi-pin-modular-connector']
  };

  function showPreview(product, previewCol) {
    if (!product) return;
    const preview = previewCol.querySelector('.mega-preview');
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

  function buildMegaMenus(products) {
    const menus = document.querySelectorAll('.mega-menu');
    if (!menus.length) return;
    
    menus.forEach(menu => {
      const row = document.createElement('div');
      row.className = 'row';
      
      const left = document.createElement('div');
      left.className = 'col-md-8 mega-list-col';
      
      const right = document.createElement('div');
      right.className = 'col-md-4 mega-preview-col';
      
      const catCols = document.createElement('div');
      catCols.className = 'row';
      
      const keys = Object.keys(categoryMap);
      const chunkSize = Math.ceil(keys.length / 3);
      
      for (let j = 0; j < 3; j++) {
        const col = document.createElement('div');
        col.className = 'col-md-4';
        
        keys.slice(j * chunkSize, j * chunkSize + chunkSize).forEach(catName => {
          const h = document.createElement('h6');
          h.textContent = catName;
          col.appendChild(h);
          
          categoryMap[catName].forEach(slug => {
            const product = products.find(x => x.slug === slug);
            if (!product) return;
            
            const link = document.createElement('a');
            link.href = 'product-detail.html?product=' + encodeURIComponent(product.slug);
            link.dataset.slug = product.slug;
            link.className = 'mega-item';
            link.innerHTML = '<span class="mega-item-title">' + product.title + '</span>';
            
            // Desktop preview triggers
            ['mouseenter', 'pointerenter', 'focus'].forEach(eventType => {
              link.addEventListener(eventType, () => showPreview(product, right));
            });
            
            // Mobile tap support
            link.addEventListener('touchstart', () => {
              showPreview(product, right);
            });
            
            col.appendChild(link);
          });
        });
        
        catCols.appendChild(col);
      }
      
      left.appendChild(catCols);
      
      const preview = document.createElement('div');
      preview.className = 'mega-preview';
      preview.innerHTML = '<div class="preview-inner"><em>Hover a product to preview details</em></div>';
      right.appendChild(preview);
      
      row.appendChild(left);
      row.appendChild(right);
      
      menu.innerHTML = '';
      menu.appendChild(row);
    });
  }

  // Fetch products and build mega menus
  fetch('data/products.json')
    .then(response => {
      if (!response.ok) throw new Error('Failed to fetch products');
      return response.json();
    })
    .then(list => buildMegaMenus(list))
    .catch(error => {
      console.log('Mega menu data loading info:', error);
      // Fallback: show basic menu
      buildMegaMenus([]);
    });

  // Close mega menu on mobile when clicking outside
  document.addEventListener('click', function(e) {
    const megaDropdown = e.target.closest('.mega-dropdown');
    if (!megaDropdown) {
      document.querySelectorAll('.mega-menu').forEach(menu => {
        if (window.getComputedStyle(menu).display === 'block') {
          const dropdown = menu.closest('.mega-dropdown');
          if (dropdown) dropdown.classList.remove('show');
        }
      });
    }
  });
});