(function() {
  window.EccTooltip = {
    container: null,
    visible: false,
    autoHideTimeout: null,

    init() {
      if (this.container) return;
      this.container = document.createElement('div');
      this.container.className = 'ecc-tooltip-container';
      document.body.appendChild(this.container);
    },

    update(tag, classes, currentLevel, totalLevels) {
      this.init();
      const selector = `${tag}${classes ? '.' + classes.replace(/\s+/g, '.') : ''}`;
      
      this.container.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 4px; color: #60a5fa;">Selected</div>
        <div style="font-family: monospace; margin-bottom: 8px;">${selector}</div>
        <div style="font-size: 12px; color: #9ca3af; margin-bottom: 12px;">Level ${currentLevel} / ${totalLevels}</div>
        
        <div style="font-size: 12px; line-height: 1.6;">
          <div style="display: flex; gap: 8px;"><span>ðŸ–±ï¸</span><span>Shift + Wheel = Parent / Child</span></div>
          <div style="display: flex; gap: 8px; margin-top: 4px;"><span>âŒ¨ï¸</span><span>â†‘ â†“ = Parent / Child</span></div>
          <div style="margin-top: 8px; color: #9ca3af;">Click / Enter = Select</div>
          <div style="color: #9ca3af;">Esc / Right-Click = Cancel</div>
        </div>
      `;
      this.show();
    },

    showHint() {
      this.init();
      this.container.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 4px;">Selection Mode</div>
        <div style="font-size: 12px; line-height: 1.6;">
          Hover to highlight<br>
          Shift + Wheel = Parent / Child<br>
          â†‘ â†“ = Navigate<br>
          Click / Enter = Select<br>
          Esc / Right-Click = Cancel
        </div>
      `;
      this.show();
      
      clearTimeout(this.autoHideTimeout);
      this.autoHideTimeout = setTimeout(() => {
        if (this.visible && this.container.innerHTML.includes('Selection Mode')) {
          this.hide();
        }
      }, 4000);
    },

    move(clientX, clientY) {
      if (!this.container || !this.visible) return;
      
      let left = clientX + 15;
      let top = clientY + 15;
      
      const rect = this.container.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      if (left + rect.width > viewportWidth) left = clientX - rect.width - 15;
      if (top + rect.height > viewportHeight) top = clientY - rect.height - 15;
      if (left < 0) left = 15;
      if (top < 0) top = 15;
      
      this.container.style.left = `${left}px`;
      this.container.style.top = `${top}px`;
    },

    show() {
      if (this.container) {
        this.container.style.display = 'block';
        this.visible = true;
      }
    },

    hide() {
      if (this.container) {
        this.container.style.display = 'none';
        this.visible = false;
        clearTimeout(this.autoHideTimeout);
      }
    },
    
    remove() {
      this.hide();
      if (this.container && this.container.parentNode) {
        this.container.parentNode.removeChild(this.container);
      }
      this.container = null;
    }
  };
})();
