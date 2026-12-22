window.addEventListener('DOMContentLoaded', () => {
    // enable tooltips everywhere
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new bootstrap.Tooltip(tooltipTriggerEl)
    });

    addCopyButtons();
});

/** Add a "copy to clipboard" button to every highlighted code block. */
function addCopyButtons() {
    if (!navigator.clipboard) {
      return;
    }
    document.querySelectorAll('pre[class*="language-"]').forEach((pre) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'code-block';
      pre.replaceWith(wrapper);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-sm btn-light code-copy';
      const setLabel = (icon, label) => {
        button.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i> <span aria-live="polite">${label}</span>`;
      };
      setLabel('bi-clipboard', 'Copy');

      let timer;
      button.addEventListener('click', async () => {
        // lines are separated by <br>, which textContent would drop
        const code = pre.cloneNode(true);
        code.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
        try {
          await navigator.clipboard.writeText(code.textContent);
          setLabel('bi-check-lg', 'Copied');
        } catch (e) {
          setLabel('bi-x-lg', 'Copy failed');
        }
        clearTimeout(timer);
        timer = setTimeout(() => setLabel('bi-clipboard', 'Copy'), 2000);
      });
      wrapper.append(button, pre);
    });
}
