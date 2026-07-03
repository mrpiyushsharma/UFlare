// Category slider controls with enhanced smooth scrolling
document.addEventListener('DOMContentLoaded', function(){
	const prev = document.querySelector('.slider-btn.prev');
	const next = document.querySelector('.slider-btn.next');
	const track = document.querySelector('.slider-track');
	if (!track) return;

	const scrollAmount = () => Math.round(track.clientWidth * 0.7);

	prev && prev.addEventListener('click', () => {
		track.scrollBy({ left: -scrollAmount(), behavior: 'auto' });
	});
	next && next.addEventListener('click', () => {
		track.scrollBy({ left: scrollAmount(), behavior: 'auto' });
	});

	// Add keyboard navigation
	track.addEventListener('keydown', (e) => {
		if (e.key === 'ArrowLeft') {
			prev.click();
		} else if (e.key === 'ArrowRight') {
			next.click();
		}
	});
});

// Toggle product card details with smooth animations and accessibility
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
				// Close other expanded cards
				document.querySelectorAll('.product-card.expanded').forEach(c => {
					if (c !== card) {
						c.classList.remove('expanded');
						const t = c.querySelector('.product-toggle');
						if (t) t.setAttribute('aria-expanded', 'false');
					}
				});
				// Instant scroll to expanded card
				try { 
					card.scrollIntoView({ behavior: 'auto', block: 'center' }); 
				} catch (e) {}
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
			section.scrollIntoView({ behavior: 'auto', block: 'start' });
			section.classList.add('catalogue-search-highlight');
			Array.from(main.querySelectorAll('.product-category, .catalogue-entry, .product-card')).filter(n => !n.classList.contains('catalogue-search-highlight')).forEach(o => o.style.opacity = '0.45');
			return;
		}
		const term = cat.replace(/[-_]/g, ' ').toLowerCase();
		const candidates = Array.from(main.querySelectorAll('a, h5, li, h4'));
		const matches = candidates.filter(el => (el.textContent || '').toLowerCase().includes(term));
		if (matches.length === 0) return;
		const first = matches[0];
		first.scrollIntoView({ behavior: 'auto', block: 'center' });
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

// Enhanced search suggestions with visual improvements
document.addEventListener('DOMContentLoaded', function(){
  const searchInput = document.querySelector('.search-box input');
  if (!searchInput) return;
  let products = [];
  let categories = ['Heat shrink tubing', 'Wire conduits', 'Cable management', 'Sleeving', 'Connectors', 'Cable ties'];
  const suggestionBox = document.createElement('div');
  suggestionBox.className = 'search-suggestions';
  Object.assign(suggestionBox.style, {
    position: 'absolute', 
    zIndex: '9999', 
    background: '#fff', 
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    width: '100%', 
    maxHeight: '320px', 
    overflowY: 'auto', 
    display: 'none',
    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
    marginTop: '4px'
  });
  searchInput.parentNode.style.position = 'relative';
  searchInput.parentNode.appendChild(suggestionBox);
  
  fetch('data/products.json')
    .then(res => res.json())
    .then(data => { products = data; })
    .catch(() => {});
  
  function showSuggestions(results) {
    suggestionBox.innerHTML = '';
    if (results.length === 0) {
      suggestionBox.style.display = 'none';
      return;
    }
    results.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'search-suggestion-item';
      Object.assign(div.style, {
        padding: '12px 16px', 
        cursor: 'pointer', 
        borderBottom: '1px solid #f0f0f0',
        transition: 'all 0.2s ease',
        color: '#1a1a1a'
      });
      div.innerHTML = `<strong>${item.label}</strong><span style="font-size:12px; color:#999; margin-left:8px;">${item.type}</span>`;
      
      div.addEventListener('mouseenter', function(){
        this.style.backgroundColor = '#f3f4f6';
        this.style.paddingLeft = '20px';
      });
      
      div.addEventListener('mouseleave', function(){
        this.style.backgroundColor = 'transparent';
        this.style.paddingLeft = '16px';
      });
      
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
      results = products
        .filter(p => p.title.toLowerCase().includes(val))
        .map(p => ({label: p.title, slug: p.slug, type: 'product'}))
        .slice(0, 5);
    }
    results = results.concat(
      categories
        .filter(c => c.toLowerCase().includes(val))
        .map(c => ({label: c, slug: c.toLowerCase().replace(/ /g, '-'), type: 'category'}))
        .slice(0, 5 - results.length)
    );
    showSuggestions(results);
  });
  
  searchInput.addEventListener('blur', function(){
    setTimeout(() => { suggestionBox.style.display = 'none'; }, 150);
  });
  
  searchInput.addEventListener('focus', function(){
    if (this.value.trim()) {
      this.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
});
// Handle Resources link navigation
document.addEventListener('DOMContentLoaded', function(){
  // Check if we need to scroll to resources section
  if (window.location.hash === '#resources') {
    const resourcesSection = document.getElementById('resources');
    if (resourcesSection) {
      resourcesSection.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }
});

// ===== CLEAN NAVIGATION WITHOUT GLITCHES ===== 
document.addEventListener('DOMContentLoaded', function(){
  // Handle anchor links with smooth scroll
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });
  });
  
  // Auto-close mobile menu when clicking a navigation link
  const navbarToggler = document.querySelector('.navbar-toggler');
  const navbarCollapse = document.querySelector('.navbar-collapse');
  const navLinks = document.querySelectorAll('.navbar-nav a');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      if (navbarCollapse && navbarCollapse.classList.contains('show')) {
        navbarToggler.click();
      }
    });
  });
  
  // Update active nav link based on current page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html') || href === '#') {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
});
  const scrollTopBtn = document.createElement('button');
  scrollTopBtn.innerHTML = '<i class="bi bi-chevron-up"></i>';
  scrollTopBtn.className = 'scroll-to-top-btn';
  scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
  
  // Add styles for scroll to top button
  if (!document.getElementById('scroll-top-styles')) {
    const style = document.createElement('style');
    style.id = 'scroll-top-styles';
    style.textContent = `
      .scroll-to-top-btn {
        position: fixed;
        bottom: 170px;
        right: 20px;
        background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
        color: #fff;
        padding: 12px;
        border-radius: 50%;
        border: none;
        font-size: 18px;
        cursor: pointer;
        display: none;
        z-index: 99;
        box-shadow: var(--shadow-lg);
        transition: var(--transition-smooth);
        align-items: center;
        justify-content: center;
      }
      
      .scroll-to-top-btn:hover {
        transform: translateY(-4px) scale(1.1);
        box-shadow: 0 12px 35px rgba(13, 110, 253, 0.4);
      }
      
      .scroll-to-top-btn.show {
        display: flex;
      }
      
      @media (max-width: 576px) {
        .scroll-to-top-btn {
          bottom: 150px;
          right: 10px;
          padding: 10px;
          font-size: 16px;
        }
      }
      
      @media (max-width: 768px) and (orientation: landscape) {
        .scroll-to-top-btn {
          bottom: 140px;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(scrollTopBtn);
  
  // Show/hide scroll to top button
  window.addEventListener('scroll', function() {
    if (window.pageYOffset > 300) {
      scrollTopBtn.classList.add('show');
    } else {
      scrollTopBtn.classList.remove('show');
    }
  });
  
  // Scroll to top on button click
  scrollTopBtn.addEventListener('click', function() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });



// Enhance navigation active state
document.addEventListener('DOMContentLoaded', function(){
  const navLinks = document.querySelectorAll('.nav-link');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
});

// Mobile touch swipe support for category slider
document.addEventListener('DOMContentLoaded', function(){
  const slider = document.querySelector('.slider-track');
  if (!slider) return;
  
  let isDown = false;
  let startX;
  let scrollLeft;
  
  slider.addEventListener('mousedown', (e) => {
    isDown = true;
    slider.style.cursor = 'grabbing';
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
  });
  
  slider.addEventListener('mouseleave', () => {
    isDown = false;
    slider.style.cursor = 'grab';
  });
  
  slider.addEventListener('mouseup', () => {
    isDown = false;
    slider.style.cursor = 'grab';
  });
  
  slider.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startX) * 0.5;
    slider.scrollLeft = scrollLeft - walk;
  });
  
  // Touch support for mobile
  slider.addEventListener('touchstart', (e) => {
    startX = e.touches[0].pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
  });
  
  slider.addEventListener('touchmove', (e) => {
    const x = e.touches[0].pageX - slider.offsetLeft;
    const walk = (x - startX) * 0.5;
    slider.scrollLeft = scrollLeft - walk;
  });
});