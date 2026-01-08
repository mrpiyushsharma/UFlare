// Category slider controls
document.addEventListener('DOMContentLoaded', function(){
	const prev = document.querySelector('.slider-btn.prev');
	const next = document.querySelector('.slider-btn.next');
	const track = document.querySelector('.slider-track');
	if (!track) return;

	const scrollAmount = () => Math.round(track.clientWidth * 0.7);

	prev && prev.addEventListener('click', () => {
		track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
	});
	next && next.addEventListener('click', () => {
		track.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
	});
});

// Toggle product card details: accessible click + keyboard handlers
document.addEventListener('DOMContentLoaded', function(){
	const toggles = Array.from(document.querySelectorAll('.product-toggle'));
	if (toggles.length === 0) return;

	toggles.forEach(toggle => {
		const card = toggle.closest('.product-card');
		if (!card) return;
		toggle.setAttribute('aria-expanded', card.classList.contains('expanded') ? 'true' : 'false');
		toggle.addEventListener('click', () => {
			const isExpanded = card.classList.toggle('expanded');
			toggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
			if (isExpanded) {
				document.querySelectorAll('.product-card.expanded').forEach(c => {
					if (c !== card) {
						c.classList.remove('expanded');
						const t = c.querySelector('.product-toggle');
						if (t) t.setAttribute('aria-expanded', 'false');
					}
				});
				try { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
			}
		});

		toggle.addEventListener('keydown', (ev) => {
			if (ev.key === 'Enter' || ev.key === ' ') {
				ev.preventDefault();
				toggle.click();
			}
		});
	});
});

// Category parameter handling: if user comes from a category card, highlight matching items on Products page
document.addEventListener('DOMContentLoaded', function(){
	try {
		const params = new URLSearchParams(window.location.search);
		const cat = params.get('category');
		if (!cat) return;
		const main = document.querySelector('main');
		if (!main) return;
		const section = document.getElementById(cat);
		if (section) {
			section.scrollIntoView({ behavior: 'smooth', block: 'start' });
			section.classList.add('catalogue-search-highlight');
			Array.from(main.querySelectorAll('.product-category, .catalogue-entry, .product-card')).filter(n => !n.classList.contains('catalogue-search-highlight')).forEach(o => o.style.opacity = '0.45');
			return;
		}
		const term = cat.replace(/[-_]/g, ' ').toLowerCase();
		const candidates = Array.from(main.querySelectorAll('a, h5, li, h4'));
		const matches = candidates.filter(el => (el.textContent || '').toLowerCase().includes(term));
		if (matches.length === 0) return;
		const first = matches[0];
		first.scrollIntoView({ behavior: 'smooth', block: 'center' });
		matches.forEach(el => {
			el.classList.add('catalogue-search-highlight');
			const parentLi = el.closest('li');
			if (parentLi) parentLi.classList.add('catalogue-search-highlight');
			const productCard = el.closest('.product-card');
			if (productCard) productCard.classList.add('catalogue-search-highlight');
		});
		Array.from(main.querySelectorAll('.catalogue-entry, li, .product-card')).filter(n => !n.classList.contains('catalogue-search-highlight')).forEach(o => o.style.opacity = '0.45');
	} catch (e) {}
});

// Populate catalogue list dynamically by fetching the directory index
document.addEventListener('DOMContentLoaded', function(){
	const containers = Array.from(document.querySelectorAll('#catalogue-list'));
	if (containers.length === 0) return;
	const manifestPaths = ['catalogue/catalogues.json', '/catalogue/catalogues.json', '../catalogue/catalogues.json'];
	function populateContainerWithList(container, list) {
		if (!Array.isArray(list) || list.length === 0) {
			container.innerHTML = '<p>No catalogues found.</p>';
			return;
		}
		container.innerHTML = '';
		list.forEach(filename => {
			const wrapper = document.createElement('div');
			wrapper.className = 'catalogue-entry';
			const download = document.createElement('a');
			download.className = 'catalogue-btn';
			download.href = 'catalogue/' + encodeURIComponent(filename).replace(/%2F/g, '/');
			download.setAttribute('download', '');
			download.target = '_blank';
			const label = decodeURIComponent(filename).replace(/[-_]/g, ' ').replace(/\.[^.]+$/, '');
			download.innerHTML = '<i class="bi bi-file-earmark-pdf"></i> ' + label;
			const preview = document.createElement('button');
			preview.type = 'button';
			preview.className = 'catalogue-preview-btn catalogue-btn';
			preview.textContent = 'Preview';
			preview.addEventListener('click', () => {
				const modalEl = document.getElementById('cataloguePreviewModal');
				const iframe = modalEl.querySelector('iframe');
				iframe.src = download.href;
				const modal = new bootstrap.Modal(modalEl);
				modal.show();
			});
			wrapper.appendChild(download);
			wrapper.appendChild(preview);
			container.appendChild(wrapper);
		});
	}
	(function tryManifests(i){
		if (i >= manifestPaths.length) {
			fetch('catalogue/').then(res => {
				if (!res.ok) throw new Error('Network response not ok');
				return res.text();
			}).then(html => {
				const parser = new DOMParser();
				const doc = parser.parseFromString(html, 'text/html');
				const anchors = Array.from(doc.querySelectorAll('a[href]'));
				const fileLinks = anchors.map(a => a.getAttribute('href')).map(href => {
					if (!href) return null;
					const clean = href.split('?')[0];
					if (clean === '../' || clean === './' || clean === '/') return null;
					const parts = clean.split('/');
					return parts.pop();
				}).filter(Boolean).filter(name => /\.(pdf|zip|docx?|xlsx?)$/i.test(name)).filter((v,i,a) => a.indexOf(v) === i);
				if (fileLinks.length === 0) {
					containers.forEach(c => c.innerHTML = '<p>No catalogues found.</p>');
					return;
				}
				containers.forEach(c => populateContainerWithList(c, fileLinks));
			}).catch(() => {
				containers.forEach(c => c.innerHTML = '<a class="catalogue-btn" href="catalogue/uflare-catalogue.pdf" download><i class="bi bi-file-earmark-pdf"></i> Download Catalogue</a>');
			});
			return;
		}
		fetch(manifestPaths[i]).then(res => {
			if (!res.ok) throw new Error('no manifest at ' + manifestPaths[i]);
			return res.json();
		}).then(list => {
			containers.forEach(c => populateContainerWithList(c, list));
		}).catch(() => tryManifests(i+1));
	})(0);
});

// Product & category searchbar logic
document.addEventListener('DOMContentLoaded', function(){
  const searchInput = document.querySelector('.search-box input');
  if (!searchInput) return;
  let products = [];
  let categories = ['Heat shrink tubing', 'Wire conduits', 'Cable management', 'Sleeving', 'Connectors', 'Cable ties'];
  const suggestionBox = document.createElement('div');
  suggestionBox.className = 'search-suggestions';
  Object.assign(suggestionBox.style, {position: 'absolute', zIndex: '9999', background: '#fff', border: '1px solid #ccc', width: '100%', maxHeight: '260px', overflowY: 'auto', display: 'none'});
  searchInput.parentNode.appendChild(suggestionBox);
  fetch('data/products.json').then(res => res.json()).then(data => { products = data; }).catch(() => {});
  function showSuggestions(results) {
    suggestionBox.innerHTML = '';
    if (results.length === 0) {
      suggestionBox.style.display = 'none';
      return;
    }
    results.forEach(item => {
      const div = document.createElement('div');
      div.className = 'search-suggestion-item';
      Object.assign(div.style, {padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee'});
      div.textContent = item.label;
      div.addEventListener('mousedown', function(e){
        e.preventDefault();
        window.location.href = (item.type === 'product' ? 'product-detail.html?product=' : 'products.html?category=') + encodeURIComponent(item.slug);
        suggestionBox.style.display = 'none';
      });
      suggestionBox.appendChild(div);
    });
    suggestionBox.style.display = 'block';
  }
  searchInput.addEventListener('input', function(){
    const val = searchInput.value.trim().toLowerCase();
    if (!val) {
      suggestionBox.style.display = 'none';
      return;
    }
    let results = [];
    if (products && products.length) {
      results = products.filter(p => p.title.toLowerCase().includes(val)).map(p => ({label: p.title, slug: p.slug, type: 'product'}));
    }
    results = results.concat(categories.filter(c => c.toLowerCase().includes(val)).map(c => ({label: c, slug: c.toLowerCase().replace(/ /g, '-'), type: 'category'})));
    showSuggestions(results);
  });
  searchInput.addEventListener('blur', function(){
    setTimeout(() => { suggestionBox.style.display = 'none'; }, 150);
  });
});
