document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const isSubpage = document.body.classList.contains('subpage-body');

    if (navbar && !isSubpage) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('nav-open');
        });
    }

    // Issue period filtering on index.html
    const issueFilters = document.getElementById('issueFilters');
    if (issueFilters) {
        const cards = document.querySelectorAll('#archiveGrid .issue-card');
        issueFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (!btn) return;
            issueFilters.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const period = btn.dataset.period;
            cards.forEach(card => {
                card.style.display = (period === 'all' || card.dataset.period === period) ? 'flex' : 'none';
            });
        });
    }

    // Blog post category filtering on /beitraege/
    const postFilters = document.getElementById('postFilters');
    if (postFilters) {
        const cards = document.querySelectorAll('.post-list-card');
        postFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (!btn) return;
            postFilters.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.filter;
            cards.forEach(card => {
                card.style.display = (cat === 'all' || card.dataset.category === cat) ? 'flex' : 'none';
            });
        });
    }

    // Flat topic hub filtering & live search on /themen/
    const topicFilters = document.getElementById('topicFilters');
    const topicSearchInput = document.getElementById('topicSearchInput');
    const topicSearchCount = document.getElementById('topicSearchCount');
    if (topicFilters || topicSearchInput) {
        const cards = Array.from(document.querySelectorAll('#flatTopicsGrid .flat-topic-card'));
        let activeCat = 'all';

        const applyTopicFilter = () => {
            const query = (topicSearchInput ? topicSearchInput.value : '').trim().toLowerCase();
            let visible = 0;
            cards.forEach(card => {
                const matchCat = activeCat === 'all' || card.dataset.category === activeCat;
                const haystack = (card.textContent + ' ' + (card.dataset.keywords || '')).toLowerCase();
                const matchSearch = !query || haystack.includes(query);
                const show = matchCat && matchSearch;
                card.style.display = show ? 'flex' : 'none';
                if (show) visible++;
            });
            if (topicSearchCount) {
                topicSearchCount.textContent = `${visible} von ${cards.length} Einträgen`;
            }
        };

        if (topicFilters) {
            topicFilters.addEventListener('click', (e) => {
                const btn = e.target.closest('.tab-btn');
                if (!btn) return;
                topicFilters.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeCat = btn.dataset.filter || 'all';
                applyTopicFilter();
            });
        }

        if (topicSearchInput) {
            topicSearchInput.addEventListener('input', applyTopicFilter);
        }

        applyTopicFilter();
    }

    // Track PDF clicks in GoatCounter (cookieless event)
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href$=".pdf"], a[href*=".pdf?"]');
        if (!link || !window.goatcounter || typeof window.goatcounter.count !== 'function') return;
        const href = link.getAttribute('href') || '';
        const filename = href.split('/').pop().split('?')[0];
        if (!filename) return;
        window.goatcounter.count({
            path: 'pdf/' + filename,
            title: 'PDF: ' + filename,
            event: true
        });
    });
});
