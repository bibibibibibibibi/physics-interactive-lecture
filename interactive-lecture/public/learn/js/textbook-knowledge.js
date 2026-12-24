/* Bind a graph fragment to the block that contains its source quotation. */
window.TextbookKnowledge = (function () {
  'use strict';

  const prefix = '#concept-';
  const fields = ['html', 'latex', 'title', 'body', 'problem', 'label', 'answer', 'solution_steps'];
  const graphUrl = '/learn/knowledge-map.html';

  function fragmentId() {
    if (!location.hash.startsWith(prefix)) return '';
    try { return decodeURIComponent(location.hash.slice(prefix.length)); }
    catch { return ''; }
  }

  function matchingField(block, match) {
    for (const field of fields) {
      const value = block[field];
      if (typeof value === 'string' && value.includes(match)) return { field };
      if (Array.isArray(value)) {
        const step = value.findIndex(text => typeof text === 'string' && text.includes(match));
        if (step !== -1) return { field, step };
      }
    }
    return null;
  }

  function renderedTarget(container, source, match) {
    const content = container.firstElementChild;
    const selectors = {
      body: '.co-body', problem: '.ex-problem', answer: '.ex-answer',
      title: '.co-title, .sec-title, summary, .media-head, .sim-title',
    };
    if (source.field === 'solution_steps') {
      return content.querySelectorAll('.steps > li')[source.step] || content;
    }
    const part = selectors[source.field] && content.querySelector(selectors[source.field]);
    if (part) return part;
    if (source.field === 'html') {
      // KaTeX rewrites inline TeX, so its literal source may have disappeared from the paragraph.
      if (content.childElementCount === 1 && content.firstElementChild.tagName === 'P') {
        return content.firstElementChild;
      }
      const paragraphs = Array.from(content.querySelectorAll('p, h2, h3, h4, h5, h6, li'))
        .filter(node => node.textContent.includes(match));
      if (paragraphs.length === 1) return paragraphs[0];
    }
    return content.id ? container : content;
  }

  function attach(data, host, original) {
    // The enhanced edition interleaves examples and inquiry panels with the original blocks.
    const blocks = original || Array.from(host.children);
    const header = document.querySelector('.tb-head');
    const back = document.getElementById('tb-concept-back');
    const status = document.getElementById('tb-concept-status');
    let catalog, active, addedTabIndex, stopWatching, revision = 0;

    function clear() {
      if (stopWatching) stopWatching();
      if (active) {
        active.removeAttribute('id');
        if (addedTabIndex) active.removeAttribute('tabindex');
        active.classList.remove('tb-concept-target');
        active = null;
      }
      back.hidden = true;
      status.hidden = true;
      status.textContent = '';
    }

    function concepts() {
      if (!catalog) {
        const file = data.chapter <= 8 ? 'concepts-00-08.json' : 'concepts-09-16.json';
        catalog = fetch('/learn/data/knowledge/' + file).then(response => {
          if (!response.ok) throw new Error('catalog');
          return response.json();
        }).catch(error => { catalog = null; throw error; });
      }
      return catalog;
    }

    function position(target) {
      host.style.setProperty('--tb-anchor-offset', header.offsetHeight + 14 + 'px');
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    }

    // Lazy figures above the target can finish loading after the initial jump.
    // Keep the target readable until the reader takes control of the page.
    function watchLayout(target) {
      const controller = new AbortController();
      const observer = new ResizeObserver(() => {
        const top = target.getBoundingClientRect().top;
        if (top < header.getBoundingClientRect().bottom + 4 || top >= innerHeight) position(target);
      });
      observer.observe(host);
      observer.observe(header);
      stopWatching = () => {
        observer.disconnect();
        controller.abort();
        stopWatching = null;
      };
      for (const eventName of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
        window.addEventListener(eventName, stopWatching, { passive: true, signal: controller.signal });
      }
    }

    async function navigate() {
      const current = ++revision;
      clear();
      const id = fragmentId();
      if (!id) return;
      const viaReview = new URLSearchParams(location.search).get('via') === 'review';
      back.href = graphUrl;
      back.textContent = '返回知识图谱';
      // A prerequisite opens beside the original question, without a map breadcrumb.
      back.hidden = viaReview;
      let collection;
      try { collection = await concepts(); }
      catch {
        if (current !== revision) return;
        status.textContent = '知识点索引暂时无法加载，本节正文可继续阅读。';
        status.hidden = false;
        return;
      }
      if (current !== revision) return;
      const concept = Array.isArray(collection.concepts) && collection.concepts.find(item =>
        item.id === id && item.ch === data.id && String(item.sec) === String(data.sec));
      const hits = [];
      if (concept && typeof concept.match === 'string' && concept.match.length) {
        data.blocks.forEach((block, index) => {
          const source = matchingField(block, concept.match);
          if (source) hits.push({ index, source });
        });
      }
      if (hits.length !== 1 || !blocks[hits[0].index]) {
        status.textContent = '本节未能唯一定位该知识点，可在知识图谱中重新选择。';
        status.hidden = false;
        return;
      }
      const hit = hits[0];
      const container = blocks[hit.index];
      const target = renderedTarget(container, hit.source, concept.match);
      target.closest('.rd-solution')?.dispatchEvent(new Event('reader-reveal'));
      active = target.id ? container : target;
      active.id = 'concept-' + id;
      addedTabIndex = !active.hasAttribute('tabindex') && active.tabIndex < 0;
      if (addedTabIndex) active.tabIndex = -1;
      active.classList.add('tb-concept-target');
      for (let parent = active; parent && parent !== host; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true;
      }
      back.textContent = '返回图谱 · ' + concept.label;
      back.href = graphUrl + prefix + encodeURIComponent(id);
      requestAnimationFrame(async () => {
        // The first layout starts loading local KaTeX fonts. Wait for their metrics before focusing.
        target.getBoundingClientRect();
        await document.fonts.ready;
        if (current !== revision) return;
        active.focus({ preventScroll: true });
        position(active);
        watchLayout(active);
      });
    }
    window.addEventListener('hashchange', navigate);
    navigate();
  }
  return { attach };
})();
