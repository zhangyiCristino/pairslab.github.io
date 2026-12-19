(() => {
  const programs = document.querySelector('.programs');
  const menu = document.querySelector('.research-choices');
  const dialog = document.querySelector('.research-player');
  const player = dialog.querySelector('video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const preferStill = () => motion.matches || !!navigator.connection?.saveData;
  let paused = preferStill();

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
    let start;
    gallery.addEventListener('touchstart', event => {
      const onMedia = event.target.closest('.project-media figure, .project-media > img') && !event.target.closest('button');
      start = onMedia && event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    gallery.addEventListener('touchcancel', () => { start = null; });
    gallery.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < Math.max(44, Math.abs(dy) * 1.5)) return;
      if (event.cancelable) event.preventDefault();
      selectProject(dx < 0 ? 1 : -1);
    });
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

  // Keep the lab companions accessible once the reader has reached the footer.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('research-at-footer', entry.intersectionRatio >= .5);
    }, {threshold: .5}).observe(document.querySelector('.site-footer'));
  }
})();
