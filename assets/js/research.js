(() => {
  const programs = document.querySelector('.programs');
  const menu = document.querySelector('.research-choices');
  const dialog = document.querySelector('.research-player');
  const player = dialog.querySelector('video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const preferStill = () => motion.matches || !!navigator.connection?.saveData;
  let paused = preferStill();

  const onSwipe = (area, move, accepts = () => true) => {
    let start;
    area.addEventListener('touchstart', event => {
      start = event.touches.length === 1 && accepts(event.target) ? event.touches[0] : null;
    }, {passive: true});
    area.addEventListener('touchcancel', () => { start = null; });
    area.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < Math.max(44, Math.abs(dy) * 1.5)) return;
      if (event.cancelable) event.preventDefault();
      move(dx < 0 ? 1 : -1);
    });
  };

  // Rotating the overview never scrolls the page. Only the front link navigates.
  const deck = document.querySelector('.direction-deck');
  if (deck) {
    const cards = [...deck.querySelectorAll('.direction-card')];
    const choices = [...deck.querySelectorAll('.direction-index button')];
    const status = deck.querySelector('[role="status"]');
    const wrap = i => (i + cards.length) % cards.length;
    let active = 0;
    const show = index => {
      const focusCard = document.activeElement === cards[active];
      active = wrap(index);
      cards.forEach((card, i) => {
        const offset = wrap(i - active);
        card.dataset.place = offset === 0 ? 'front' : offset === 1 ? 'right' :
          offset === cards.length - 1 ? 'left' : 'back';
        card.inert = i !== active;
        choices[i].setAttribute('aria-pressed', String(i === active));
      });
      if (focusCard) cards[active].focus({preventScroll: true});
      status.textContent = cards[active].querySelector('strong').textContent +
        ', ' + (active + 1) + ' of ' + cards.length;
    };
    deck.querySelectorAll('.direction-step').forEach(button => {
      button.addEventListener('click', () => show(active + Number(button.dataset.step)));
    });
    choices.forEach((button, i) => button.addEventListener('click', () => show(i)));
    deck.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = {ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      show(target);
      if (choices.includes(event.target)) choices[active].focus({preventScroll: true});
    });
    onSwipe(deck.querySelector('.direction-stage'), step => show(active + step));
    show(Math.max(0, cards.findIndex(card => card.hash === location.hash)));
    deck.classList.add('is-ready');
  }

  const revealButton = button => {
    const row = button.parentElement;
    const bounds = row.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    if (box.left >= bounds.left - 1 && box.right <= bounds.right + 1) return;
    const left = box.left < bounds.left ? box.left - bounds.left : box.right - bounds.right;
    row.scrollBy({left, behavior: motion.matches ? 'instant' : 'smooth'});
  };

  // Keep all four sections in document order so native anchors, history and
  // links from the homepage land in the same place.
  if (menu) {
    const links = [...menu.querySelectorAll('[data-research-choice]')];
    const sections = links.map(link => document.getElementById(link.dataset.researchChoice));
    let current = -1;
    const markSection = () => {
      const bottom = menu.getBoundingClientRect().bottom;
      menu.toggleAttribute('data-pinned', programs.getBoundingClientRect().top <= bottom + 1);
      const edge = bottom + innerHeight * .2;
      let index = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= edge) index = i;
      });
      if (index === current) return;
      links[current]?.removeAttribute('aria-current');
      current = index;
      links[index].setAttribute('aria-current', 'location');
      revealButton(links[index]);
    };
    addEventListener('scroll', markSection, {passive: true});
    addEventListener('resize', markSection);
    if ('ResizeObserver' in window) new ResizeObserver(markSection).observe(programs);
    markSection();
  }

  const syncMedia = () => {
    programs.dataset.previewsPaused = String(paused || dialog.open);
    programs.querySelectorAll('.preview-toggle').forEach(button => {
      button.setAttribute('aria-label', paused ? 'Play previews' : 'Pause previews');
    });
    document.dispatchEvent(new Event('pairs:mediachange'));
  };

  // The horizontal project strip and multi-camera views use the same selection
  // and keyboard behavior. A search only filters the strip it belongs to.
  const switcher = (row, panels) => {
    if (!row) return;
    const buttons = [...row.querySelectorAll('button')];
    const directory = row.closest('.project-directory');
    const steps = directory?.querySelectorAll('[data-step]') || [];
    const search = directory?.querySelector('input');
    const status = directory?.querySelector('[role="status"]');
    const empty = directory?.parentElement.querySelector('.project-empty');
    const overview = directory?.closest('article').querySelector('.program-link');
    const all = buttons.map((_, i) => i);
    let results = all;
    let position = 0;
    let active;

    const select = (target, focus = false) => {
      const count = results.length;
      position = count ? (target + count) % count : 0;
      active = results[position];
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === active));
        button.tabIndex = i === active ? 0 : -1;
        panels[i].hidden = i !== active;
      });
      steps.forEach(button => { button.disabled = count < 2; });
      if (status) {
        status.textContent = count ? 'Project ' + (position + 1) + ' of ' + count : '0 matches';
        empty.hidden = count > 0;
      }
      // Keep the selected work when opening the longer description, even if
      // new projects have since been inserted ahead of it in the data file.
      if (overview) overview.search = count ? '?project=' + encodeURIComponent(buttons[active].dataset.project) : '';
      if (count) {
        if (focus) buttons[active].focus({preventScroll: true});
        revealButton(buttons[active]);
        if (directory) panels[active].querySelectorAll('video[data-poster]').forEach(video => {
          video.poster = video.dataset.poster;
          delete video.dataset.poster;
        });
      }
      document.dispatchEvent(new Event('pairs:mediachange'));
    };

    if (search) {
      const text = buttons.map((button, i) =>
        (button.textContent + ' ' + panels[i].querySelector('.project-text').textContent).toLowerCase()
      );
      const filter = () => {
        const terms = search.value.toLowerCase().trim().split(/\s+/);
        results = all.filter(i => {
          const match = terms.every(term => text[i].includes(term));
          buttons[i].hidden = !match;
          return match;
        });
        select(0);
      };
      search.addEventListener('input', filter);
      empty.querySelector('button').addEventListener('click', () => {
        search.value = '';
        filter();
        search.focus({preventScroll: true});
      });
    }
    steps.forEach(button => {
      button.addEventListener('click', () => select(position + Number(button.dataset.step)));
    });
    buttons.forEach((button, i) => {
      button.addEventListener('click', () => select(results.indexOf(i)));
      button.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const index = results.indexOf(i);
        const target = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: results.length - 1}[event.key];
        if (target === undefined) return;
        event.preventDefault();
        select(target, true);
      });
    });
    const requested = directory && !overview && new URLSearchParams(location.search).get('project');
    select(requested ? Math.max(0, buttons.findIndex(button => button.dataset.project === requested)) : 0);
    if (directory && 'ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (buttons[active]) revealButton(buttons[active]);
      }).observe(row);
    }
    return step => select(position + step);
  };
  programs.querySelectorAll('.project-gallery').forEach(gallery => {
    const projects = [...gallery.querySelectorAll('.project')];
    const selectProject = switcher(gallery.querySelector('.project-index'), projects);
    gallery.querySelectorAll('.project-media').forEach(media => {
      switcher(media.querySelector('.project-views'), [...media.querySelectorAll('figure')]);
    });
    if (!selectProject || projects.length < 2) return;
    onSwipe(gallery, selectProject, target =>
      target.closest('.project-media figure, .project-media > img') && !target.closest('button')
    );
  });

  programs.addEventListener('click', event => {
    if (event.target.closest('.preview-toggle')) {
      paused = !paused;
      syncMedia();
    }
    const link = event.target.closest('.open-recording');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return;
    event.preventDefault();
    dialog.querySelector('h2').textContent = link.closest('.project').querySelector('h3').textContent;
    player.src = link.href;
    dialog.showModal();
    syncMedia();
    player.play().catch(() => {});
  });
  dialog.addEventListener('close', () => {
    player.removeAttribute('src');
    player.load();
    syncMedia();
  });
  const syncPreference = () => {
    paused = preferStill();
    syncMedia();
  };
  motion.addEventListener('change', syncPreference);
  navigator.connection?.addEventListener('change', syncPreference);
  syncMedia();
})();
