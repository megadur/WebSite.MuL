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

    // Issue period filtering & full-text PDF search on index.html
    const issueFilters = document.getElementById('issueFilters');
    const archiveSearchInput = document.getElementById('archiveSearchInput');
    if (issueFilters || archiveSearchInput) {
        const cards = Array.from(document.querySelectorAll('#archiveGrid .issue-card'));
        const searchCount = document.getElementById('archiveSearchCount');
        const searchClear = document.getElementById('archiveSearchClear');
        const searchEmpty = document.getElementById('archiveSearchEmpty');
        const searchEmptyTerm = document.getElementById('archiveSearchEmptyTerm');
        const searchEmptyReset = document.getElementById('archiveSearchEmptyReset');

        let activePeriod = 'all';
        let indexPromise = null;
        let indexFailed = false;

        const escapeHtml = (str) => str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        const parseTerms = (raw) => {
            const terms = [];
            const re = /"([^"]+)"|(\S+)/g;
            let m;
            while ((m = re.exec(raw.trim())) !== null) {
                const token = (m[1] || m[2] || '').trim().toLowerCase();
                if (token && !terms.includes(token)) terms.push(token);
            }
            return terms;
        };

        const highlightSnippet = (snippet, terms) => {
            const sorted = [...terms].sort((a, b) => b.length - a.length);
            const escapedPattern = sorted.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
            if (!escapedPattern) return escapeHtml(snippet);
            const re = new RegExp(`(${escapedPattern})`, 'gi');
            let out = '';
            let lastIdx = 0;
            let match;
            while ((match = re.exec(snippet)) !== null) {
                out += escapeHtml(snippet.slice(lastIdx, match.index));
                out += `<mark>${escapeHtml(match[0])}</mark>`;
                lastIdx = match.index + match[0].length;
            }
            out += escapeHtml(snippet.slice(lastIdx));
            return out;
        };

        const makeSnippet = (text, terms) => {
            const lower = text.toLowerCase();
            let firstIdx = -1;
            for (const term of terms) {
                const idx = lower.indexOf(term);
                if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
                    firstIdx = idx;
                }
            }
            if (firstIdx === -1) return '';
            const start = Math.max(0, firstIdx - 42);
            const end = Math.min(text.length, firstIdx + 95);
            let slice = text.slice(start, end).trim();
            if (start > 0) slice = '… ' + slice;
            if (end < text.length) slice = slice + ' …';
            return highlightSnippet(slice, terms);
        };

        const ensureArchiveIndex = () => {
            if (window.TS_ARCHIVE_INDEX) return Promise.resolve(window.TS_ARCHIVE_INDEX);
            if (indexPromise) return indexPromise;
            if (searchCount) searchCount.textContent = 'Volltextsuche wird geladen …';
            indexPromise = new Promise((resolve) => {
                const script = document.createElement('script');
                script.src = 'assets/data/archiv-suche.js';
                script.async = true;
                script.onload = () => resolve(window.TS_ARCHIVE_INDEX || null);
                script.onerror = () => {
                    indexFailed = true;
                    resolve(null);
                };
                document.head.appendChild(script);
            });
            return indexPromise;
        };

        const clearSnippets = (card) => {
            const existing = card.querySelector('.issue-match-snippets');
            if (existing) existing.remove();
        };

        const renderSnippets = (card, pdfHref, pageMatches, terms) => {
            clearSnippets(card);
            if (!pageMatches.length) return;
            const details = card.querySelector('.issue-details');
            if (!details) return;

            const box = document.createElement('div');
            box.className = 'issue-match-snippets';

            pageMatches.slice(0, 2).forEach(({ pageNum, text }) => {
                const a = document.createElement('a');
                a.href = `${pdfHref}#page=${pageNum}`;
                a.target = '_blank';
                a.className = 'issue-match-link';
                a.innerHTML = `<span class="issue-match-page">S. ${pageNum}:</span> ${makeSnippet(text, terms)}`;
                box.appendChild(a);
            });

            if (pageMatches.length > 2) {
                const more = document.createElement('div');
                more.className = 'issue-match-more';
                const extra = pageMatches.length - 2;
                more.textContent = `+ ${extra} weitere ${extra === 1 ? 'Seite' : 'Seiten'} im PDF`;
                box.appendChild(more);
            }

            const btnWrap = details.lastElementChild;
            details.insertBefore(box, btnWrap);
        };

        const applyArchiveFilter = () => {
            const rawQuery = archiveSearchInput ? archiveSearchInput.value : '';
            const terms = parseTerms(rawQuery);
            const hasQuery = terms.length > 0;
            const index = window.TS_ARCHIVE_INDEX || null;

            if (searchClear) searchClear.hidden = !hasQuery;

            if (hasQuery && !index && !indexFailed) {
                ensureArchiveIndex().then(() => applyArchiveFilter());
            }

            let visibleIssues = 0;
            let totalPageHits = 0;

            cards.forEach(card => {
                const matchPeriod = activePeriod === 'all' || card.dataset.period === activePeriod;
                const pdfLink = card.querySelector('a.btn-pdf');
                const pdfHref = pdfLink ? pdfLink.getAttribute('href') : '';

                if (!hasQuery) {
                    clearSnippets(card);
                    card.style.display = matchPeriod ? 'flex' : 'none';
                    if (matchPeriod) visibleIssues++;
                    return;
                }

                const headerText = ((card.querySelector('.issue-title')?.textContent || '') + ' ' +
                    (card.querySelector('.issue-meta')?.textContent || '')).toLowerCase();
                const pages = (index && pdfHref && index[pdfHref]) ? index[pdfHref] : [];

                const allTermsPageMatches = [];
                const anyTermPageMatches = [];

                pages.forEach((pageText, idx) => {
                    const lower = pageText.toLowerCase();
                    if (terms.every(t => lower.includes(t))) {
                        allTermsPageMatches.push({ pageNum: idx + 1, text: pageText });
                    } else if (terms.some(t => lower.includes(t))) {
                        anyTermPageMatches.push({ pageNum: idx + 1, text: pageText });
                    }
                });

                let matchSearch = allTermsPageMatches.length > 0;
                if (!matchSearch) {
                    const combined = headerText + ' ' + pages.join(' ').toLowerCase();
                    matchSearch = terms.every(t => combined.includes(t));
                }

                const show = matchPeriod && matchSearch;
                card.style.display = show ? 'flex' : 'none';

                if (show) {
                    visibleIssues++;
                    const pageMatches = allTermsPageMatches.length ? allTermsPageMatches : anyTermPageMatches;
                    totalPageHits += pageMatches.length;
                    renderSnippets(card, pdfHref, pageMatches, terms);
                } else {
                    clearSnippets(card);
                }
            });

            if (searchEmpty && searchEmptyTerm) {
                const showEmpty = hasQuery && visibleIssues === 0 && (index !== null || indexFailed);
                searchEmpty.hidden = !showEmpty;
                searchEmptyTerm.textContent = rawQuery.trim();
            }

            if (searchCount) {
                if (!hasQuery) {
                    searchCount.textContent = `${visibleIssues} ${visibleIssues === 1 ? 'Ausgabe' : 'Ausgaben'}`;
                } else if (!index && !indexFailed) {
                    searchCount.textContent = 'Volltextsuche wird geladen …';
                } else {
                    const issueLabel = `${visibleIssues} ${visibleIssues === 1 ? 'Ausgabe' : 'Ausgaben'}`;
                    const pageLabel = totalPageHits > 0
                        ? ` · ${totalPageHits} ${totalPageHits === 1 ? 'Seite' : 'Seiten'}`
                        : '';
                    searchCount.textContent = issueLabel + pageLabel;
                }
            }
        };

        if (issueFilters) {
            issueFilters.addEventListener('click', (e) => {
                const btn = e.target.closest('.tab-btn');
                if (!btn) return;
                issueFilters.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activePeriod = btn.dataset.period || 'all';
                applyArchiveFilter();
            });
        }

        if (archiveSearchInput) {
            let debounceTimer = null;
            archiveSearchInput.addEventListener('focus', () => ensureArchiveIndex());
            archiveSearchInput.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(applyArchiveFilter, 120);
            });
        }

        const resetArchiveSearch = () => {
            if (!archiveSearchInput) return;
            archiveSearchInput.value = '';
            applyArchiveFilter();
            archiveSearchInput.focus();
        };

        if (searchClear) searchClear.addEventListener('click', resetArchiveSearch);
        if (searchEmptyReset) searchEmptyReset.addEventListener('click', resetArchiveSearch);

        applyArchiveFilter();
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
        const link = e.target.closest('a[href$=".pdf"], a[href*=".pdf?"], a[href*=".pdf#"]');
        if (!link || !window.goatcounter || typeof window.goatcounter.count !== 'function') return;
        const href = link.getAttribute('href') || '';
        const filename = href.split('/').pop().split('?')[0].split('#')[0];
        if (!filename) return;
        window.goatcounter.count({
            path: 'pdf/' + filename,
            title: 'PDF: ' + filename,
            event: true
        });
    });
});
