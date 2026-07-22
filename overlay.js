(function() {
  // Aggressively clean up any orphaned UI from previous script injections to prevent duplicates
  document.querySelectorAll('.ecc-overlay-container, .ecc-fab-container').forEach(el => el.remove());

  window.EccOverlay = {
    isVisible: false,
    isFabVisible: false,
    container: null,
    fabContainer: null,
    selectedElement: null,
    
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    initialLeft: 0,
    initialTop: 0,
    
    sequenceId: 0,
    faceLock: false,
    speechBubble: null,
    currentMood: 'CALM',
    lastGreetingTime: 0,
    lastInteractionTime: Date.now(),
    actionHistory: [],
    speechHistory: [],
    isResuming: false,
    
    animationPlaylist: [],
    pendingWakeUp: false,
    hasPlayedIntro: false,
    masterAnimations: [
      { id: 'Sleep', frames: ['• •', '- -', '~ ~'] },
      { id: 'Deep Sleep', frames: ['• •', '~ ~', 'zZ.'] },
      { id: 'Happy', frames: ['• •', '- -', '^ ^'] },
      { id: 'Smile', frames: ['• •', '•ᴗ•'] },
      { id: 'Tiny Dance', frames: ['• •', '^ ^', '° °', '^ ^'] },
      { id: 'Curious', frames: ['• •', '- -', '° °'] },
      { id: 'Surprise', frames: ['• •', 'o o'] },
      { id: 'Wink', frames: ['• •', '- •'] },
      { id: 'Thinking', frames: ['• •', '◉ ◉'] },
      { id: 'Stretch', frames: ['- -', '• •', '- -', '^ ^'] },
      { id: 'Look Around', frames: ['• •', 'o  ', '  o', '• •'] },
      { id: 'Cry', frames: ['• •', '; ;', 'T T', 'Q Q'] },
      { id: 'Laugh', frames: ['• •', '^ᴗ^', '^ ^', '•ᴗ•'] },
      { id: 'Confused', frames: ['• •', '? ?', 'o ?', '? o', '• •'] },
      { id: 'Playing Dead', frames: ['• •', 'x x', ' ', 'x x', ' ', '• -', '- •', '• •', '•ᴗ•'] },
      { id: 'Embarrassed', frames: ['• •', '> <', '° °'] },
      { id: 'Proud', frames: ['• •', '^ ^', '•ᴗ•'] },
      { id: 'Scared', frames: ['• •', 'O O', '° °'] },
      { id: 'Sneezing', frames: ['• •', '> <', '^ ^'] },
      { id: 'Yawning', frames: ['• •', '- -', '~'] },
      { id: 'Rest', frames: ['• •', ' '] }
    ],

    shufflePlaylist() {
      // Fisher-Yates shuffle on a fresh copy of masterAnimations
      let arr = [...this.masterAnimations];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      this.animationPlaylist = arr;
    },

    fabX: 0,
    fabY: 0,
    
    aiMode: false,

    show(element, clickX, clickY) {
      this.remove();
      // Extra safety: remove any leftovers in the DOM
      document.querySelectorAll('.ecc-overlay-container').forEach(el => el.remove());
      
      this.selectedElement = element;
      
      this.container = document.createElement('div');
      this.container.className = 'ecc-overlay-container';
      this.container.tabIndex = -1;
      
      const header = document.createElement('div');
      header.className = 'ecc-overlay-header';
      
      const tag = element.tagName.toLowerCase();
      const classes = typeof element.className === 'string' && element.className.trim() ? 
                      '.' + element.className.trim().split(/\s+/).join('.') : '';
                      
      const collapseBtn = document.createElement('button');
      collapseBtn.className = 'ecc-overlay-collapse-btn';
      collapseBtn.title = "Collapse to Floating Button";
      collapseBtn.innerHTML = `<span style="font-weight: 700; font-family: monospace; font-size: 15px; letter-spacing: 0px;">&gt; &lt;</span>`;
      collapseBtn.onclick = (e) => {
        e.stopPropagation();
        this.showFab();
      };
      
      header.innerHTML = `
        <div class="ecc-overlay-title">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 2px;">HTML CSS Copier</div>
          <div style="font-size: 11px; opacity: 0.7;">Selected Element</div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <div style="font-family: monospace; font-size: 13px; color: var(--ecc-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 190px;">${tag}${classes}</div>
            <button id="ecc-copy-element-name" title="Copy class name" style="background: none; border: none; cursor: pointer; padding: 2px; display: flex; align-items: center; justify-content: center; color: var(--ecc-text); opacity: 0.6; transition: opacity 0.2s;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            </button>
          </div>
        </div>
      `;
      header.appendChild(collapseBtn);
      
      const copyIcon = header.querySelector('#ecc-copy-element-name');
      if (copyIcon) {
        copyIcon.onclick = (e) => {
          e.stopPropagation();
          const elName = `${tag}${classes}`;
          if (window.EccClipboard) {
            window.EccClipboard.copy(elName, 'Copied!');
          } else if (navigator.clipboard) {
            navigator.clipboard.writeText(elName);
          }
        };
        copyIcon.onmouseenter = () => copyIcon.style.opacity = '1';
        copyIcon.onmouseleave = () => copyIcon.style.opacity = '0.6';
      }
      
      this.container.addEventListener('mousedown', (e) => {
        // Prevent dragging if clicking on a button, input, or toggle switch
        if (e.target.closest('button, input, .ecc-toggle, .ecc-btn, a')) return;
        
        // Ensure container grabs focus so keyboard events work
        this.container.focus();
        
        this.isDragging = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.initialLeft = parseInt(this.container.style.left || 0);
        this.initialTop = parseInt(this.container.style.top || 0);
        document.addEventListener('mousemove', this.onDrag);
        document.addEventListener('mouseup', this.stopDrag);
        e.preventDefault();
      });

      this.onDrag = (e) => {
        if (!this.isDragging) return;
        let newLeft = this.initialLeft + (e.clientX - this.dragStartX);
        let newTop = this.initialTop + (e.clientY - this.dragStartY);
        
        const rect = this.container.getBoundingClientRect();
        const maxLeft = window.innerWidth - rect.width;
        const maxTop = window.innerHeight - rect.height;
        
        if (newLeft < 0) newLeft = 0;
        if (newTop < 0) newTop = 0;
        if (newLeft > maxLeft) newLeft = maxLeft;
        if (newTop > maxTop) newTop = maxTop;
        
        this.container.style.left = `${newLeft}px`;
        this.container.style.top = `${newTop}px`;
      };

      this.stopDrag = () => {
        this.isDragging = false;
        document.removeEventListener('mousemove', this.onDrag);
        document.removeEventListener('mouseup', this.stopDrag);
        
        const rect = this.container.getBoundingClientRect();
        chrome.storage.local.set({ popupX: rect.left, popupY: rect.top });
      };
      
      const divider = document.createElement('div');
      divider.style.borderTop = '1px solid var(--ecc-border)';
      divider.style.margin = '4px 0 0 0';

      const toggleWrapper = document.createElement('div');
      toggleWrapper.className = 'ecc-toggle-wrapper';
      toggleWrapper.innerHTML = `
        <div class="ecc-toggle-label">
          <span>AI Read Mode</span>
        </div>
        <label class="ecc-toggle">
          <input type="checkbox" id="eccAiToggle">
          <span class="ecc-slider"></span>
        </label>
      `;

      chrome.storage.local.get(['aiMode'], (result) => {
        this.aiMode = !!result.aiMode;
        const checkbox = toggleWrapper.querySelector('#eccAiToggle');
        if (checkbox) checkbox.checked = this.aiMode;
      });

      toggleWrapper.addEventListener('change', (e) => {
        if (e.target.id === 'eccAiToggle') {
          this.aiMode = e.target.checked;
          chrome.storage.local.set({ aiMode: this.aiMode });
          if (window.EccClipboard) window.EccClipboard.showToast(this.aiMode ? 'AI Read Mode ON' : 'Human Read Mode ON', 'success');
        }
      });
      
      const formatHtml = (html) => {
        if (this.aiMode) {
          return html.replace(/>\s+</g, '><').trim();
        } else {
          return html.replace(/>\s*</g, '>\n<').trim();
        }
      };
      
      const formatCss = (css) => {
        if (this.aiMode) {
          return css.replace(/\s+/g, ' ').replace(/{\s+/g, '{').replace(/;\s+/g, ';').replace(/}\s+/g, '}').replace(/\/\*[\s\S]*?\*\//g, '').trim();
        }
        return css;
      };

      const getHtml = () => {
        const clone = this.selectedElement.cloneNode(true);
        const elements = [clone, ...clone.querySelectorAll('*')];
        elements.forEach(el => {
          const attrsToRemove = [];
          Array.from(el.attributes).forEach(attr => {
            if (attr.name.startsWith('_ngcontent-') || attr.name.startsWith('_nghost-')) {
              attrsToRemove.push(attr.name);
            }
          });
          attrsToRemove.forEach(attrName => el.removeAttribute(attrName));
        });
        return formatHtml(clone.outerHTML);
      };

      const getCss = () => {
        if (window.EccCssExtractor) {
          return formatCss(window.EccCssExtractor.extract(this.selectedElement));
        }
        return '';
      };
      
      const createBtn = (className, svg, text, onClick) => {
        const btn = document.createElement('button');
        btn.className = `ecc-btn ${className}`;
        btn.innerHTML = `${svg} <span>${text}</span>`;
        btn.onclick = onClick;
        return btn;
      };

      const svgPackage = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`;
      const svgHtml = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><polyline points="10 13 8 15 10 17"></polyline><polyline points="14 13 16 15 14 17"></polyline></svg>`;
      const svgCss = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64A9 9 0 0 0 5.64 19.36L21 21l-1.64-15.36z"></path><path d="M14 19.5a5 5 0 1 0-8-5.5"></path></svg>`;
      const svgRefresh = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>`;
      const svgInfo = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
      const svgCancel = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
      const svgFeedback = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;

      const primaryBtn = createBtn('ecc-btn-primary', svgPackage, 'Copy HTML + CSS', () => {
        const html = getHtml();
        const css = getCss();
        const combined = `========================\nHTML\n========================\n\n${html}\n\n========================\nCSS\n========================\n\n${css}`;
        if (window.EccClipboard) window.EccClipboard.copy(combined, 'HTML + CSS Copied');
      });

      const htmlBtn = createBtn('', svgHtml, 'Copy HTML', () => {
        const html = getHtml();
        if (window.EccClipboard) window.EccClipboard.copy(html, 'HTML Copied');
      });

      const cssBtn = createBtn('', svgCss, 'Copy CSS', () => {
        const css = getCss();
        if (window.EccClipboard) window.EccClipboard.copy(css, 'CSS Copied');
      });
      
      const reselectBtn = createBtn('', svgRefresh, 'Select Another Element', () => {
        if (window.EccReselect) window.EccReselect();
      });
      
      const feedbackBtn = createBtn('', svgFeedback, 'Support & Feedback', () => {
        if (window.EccWelcome) window.EccWelcome.showFeedback();
      });
      
      const infoBtn = createBtn('', svgInfo, 'Help', () => {
        if (window.EccWelcome) window.EccWelcome.show(false);
      });
      
      const cancelBtn = createBtn('ecc-btn-danger', svgCancel, 'Close', () => {
        this.remove();
        if (typeof exitSelectionMode === 'function') exitSelectionMode();
        if (window.EccClipboard) window.EccClipboard.showToast('Extension closed');
      });

      this.container.appendChild(header);
      this.container.appendChild(divider);
      this.container.appendChild(toggleWrapper);
      this.container.appendChild(primaryBtn);
      this.container.appendChild(htmlBtn);
      this.container.appendChild(cssBtn);
      this.container.appendChild(reselectBtn);
      
      const smallBtnGroup = document.createElement('div');
      smallBtnGroup.style.display = 'flex';
      smallBtnGroup.style.gap = '8px';
      
      feedbackBtn.style.flex = '1';
      infoBtn.style.flex = '1';
      
      smallBtnGroup.appendChild(feedbackBtn);
      smallBtnGroup.appendChild(infoBtn);
      
      this.container.appendChild(smallBtnGroup);
      this.container.appendChild(cancelBtn);
      
      document.body.appendChild(this.container);
      
      // Auto-focus the container immediately so keyboard shortcuts are ready
      this.container.focus();
      
      this.container.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          this.remove();
          if (typeof exitSelectionMode === 'function') exitSelectionMode();
          if (window.EccClipboard) window.EccClipboard.showToast('Extension closed');
          return;
        }
        const focusable = Array.from(this.container.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])'));
        if (focusable.length === 0) return;
        
        const currentIndex = focusable.indexOf(document.activeElement);
        
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          let nextIndex = 0;
          if (currentIndex !== -1) {
            if (e.key === 'ArrowDown') {
              nextIndex = (currentIndex + 1) % focusable.length;
            } else {
              nextIndex = (currentIndex - 1 + focusable.length) % focusable.length;
            }
          }
          focusable[nextIndex].focus();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          let nextIndex = 0;
          if (currentIndex !== -1) {
            if (e.shiftKey) {
              nextIndex = (currentIndex - 1 + focusable.length) % focusable.length;
            } else {
              nextIndex = (currentIndex + 1) % focusable.length;
            }
          }
          focusable[nextIndex].focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          this.remove();
        } else if (e.key === 'Enter') {
          if (document.activeElement && document.activeElement.type === 'checkbox') {
            e.preventDefault();
            document.activeElement.click();
          }
        }
      });
      
      chrome.storage.local.get(['popupX', 'popupY'], (result) => {
        let left = result.popupX !== undefined ? result.popupX : clickX + 15;
        let top = result.popupY !== undefined ? result.popupY : clickY + 15;

        const rect = this.container.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        if (left + rect.width > viewportWidth) left = viewportWidth - rect.width - 15;
        if (top + rect.height > viewportHeight) top = viewportHeight - rect.height - 15;
        if (left < 0) left = 15;
        if (top < 0) top = 15;

        this.container.style.left = `${left}px`;
        this.container.style.top = `${top}px`;
        
        this.isVisible = true;
        
        // Focus the container itself so it can capture keyboard events without showing a focus ring on a button
        setTimeout(() => {
          if (this.container) this.container.focus();
        }, 50);
      });
    },

    showFab() {
      let spawnRect = null;
      if (this.container && this.container.style.display !== 'none') {
        const collapseBtn = this.container.querySelector('.ecc-overlay-collapse-btn');
        if (collapseBtn) {
          spawnRect = collapseBtn.getBoundingClientRect();
        } else {
          spawnRect = this.container.getBoundingClientRect();
        }
      }
      
      if (this.container) {
        this.container.style.setProperty('display', 'none', 'important');
      }
      this.isFabVisible = true;
      
      if (!this.fabContainer) {
        // Extra safety: remove any leftovers in the DOM to guarantee only 1 FAB exists
        document.querySelectorAll('.ecc-fab-container').forEach(el => el.remove());
        
        this.fabContainer = document.createElement('div');
        this.fabContainer.className = 'ecc-fab-container';
        
        const fabBtn = document.createElement('button');
        fabBtn.className = 'ecc-fab-button';
        fabBtn.title = 'Open HTML CSS Copier';
        fabBtn.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: center; font-weight: 800; font-family: monospace; font-size: 18px; letter-spacing: -1px; user-select: none;">
            <span style="color: var(--ecc-primary)">&lt;</span>
            <span class="ecc-fab-face" style="display: inline-block; min-width: 8px; text-align: center; color: var(--ecc-primary); white-space: pre; transform-origin: center; transition: transform 0.1s ease-out;"> </span>
            <span style="color: var(--ecc-primary)">&gt;</span>
          </div>
        `;
        
        const closeBtn = document.createElement('button');
        closeBtn.className = 'ecc-fab-close';
        closeBtn.title = 'Close Extension';
        closeBtn.innerHTML = `x`;
        
        try {
          let isDark = false;
          let el = document.body;
          let foundBg = false;
          while (el) {
            const bg = window.getComputedStyle(el).backgroundColor;
            if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
              const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
              if (match) {
                const r = parseInt(match[1]);
                const g = parseInt(match[2]);
                const b = parseInt(match[3]);
                const aMatch = bg.match(/rgba?\(.*?,\s*([\d.]+)\)/);
                const alpha = aMatch ? parseFloat(aMatch[1]) : 1;
                if (alpha > 0.1) {
                  const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
                  isDark = luminance < 128;
                  foundBg = true;
                  break;
                }
              }
            }
            el = el.parentElement;
          }
          if (!foundBg && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            isDark = true;
          }
          closeBtn.style.setProperty('--ecc-fab-close-color', isDark ? '#ffffff' : '#000000', 'important');
        } catch(e) {}
        
        this.fabContainer.appendChild(fabBtn);
        this.fabContainer.appendChild(closeBtn);
        document.body.appendChild(this.fabContainer);
        
        // FAB click to restore overlay
        fabBtn.onclick = (e) => {
          if (this.isDragging) return;
          this.hideFab();
        };
        
        // Close completely
        closeBtn.onclick = (e) => {
          e.stopPropagation();
          this.remove();
          if (typeof exitSelectionMode === 'function') exitSelectionMode(); // safety
          if (window.EccClipboard) window.EccClipboard.showToast('Extension closed');
        };
        
        // Draggable FAB logic
        this.fabContainer.addEventListener('mousedown', (e) => {
          if (e.target.closest('.ecc-fab-close')) return;
          this.isDragging = false; // Reset on start
          
          const startX = e.clientX;
          const startY = e.clientY;
          let lastDragX = startX;
          let lastDragY = startY;
          let lastDragTime = Date.now();
          let dragVelocityX = 0;
          let dragVelocityY = 0;
          
          const initLeft = parseInt(this.fabContainer.style.left || 0);
          const initTop = parseInt(this.fabContainer.style.top || 0);
          
          let dragMoved = false;
          
          const onDrag = (eMove) => {
            if (Math.abs(eMove.clientX - startX) > 3 || Math.abs(eMove.clientY - startY) > 3) {
              if (!dragMoved) {
                this.isDragging = true;
                dragMoved = true;
                this.resetIdleTimer();
                if (this.setPetState(5)) {
                  this.setRobotFace('° °'); // Surprise at start
                }
              }
            }
            if (!dragMoved) return;
            
            // Physics Tracking
            const now = Date.now();
            const dt = now - lastDragTime || 16;
            dragVelocityX = (eMove.clientX - lastDragX) / dt;
            dragVelocityY = (eMove.clientY - lastDragY) / dt;
            lastDragX = eMove.clientX;
            lastDragY = eMove.clientY;
            lastDragTime = now;
            
            const speed = Math.sqrt(dragVelocityX**2 + dragVelocityY**2);
            if (this.currentPetState === 5) {
               if (speed > 1.5) this.setRobotFace('° °'); // Fast
               else if (speed > 0.2) this.setRobotFace('o o'); // Slow
               else this.setRobotFace('• •'); // Stopped
            }
            
            // Transform the face opposite to drag direction (inertia effect)
            const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
            if (faceEl) {
              const maxOffset = 6;
              let offsetX = -dragVelocityX * 10;
              let offsetY = -dragVelocityY * 10;
              offsetX = Math.max(-maxOffset, Math.min(maxOffset, offsetX));
              offsetY = Math.max(-maxOffset, Math.min(maxOffset, offsetY));
              faceEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            }
            
            let newLeft = initLeft + (eMove.clientX - startX);
            let newTop = initTop + (eMove.clientY - startY);
            
            const rect = this.fabContainer.getBoundingClientRect();
            const maxLeft = window.innerWidth - rect.width;
            const maxTop = window.innerHeight - rect.height;
            
            if (newLeft < 0) newLeft = 0;
            if (newTop < 0) newTop = 0;
            if (newLeft > maxLeft) newLeft = maxLeft;
            if (newTop > maxTop) newTop = maxTop;
            
            this.fabContainer.style.left = `${newLeft}px`;
            this.fabContainer.style.top = `${newTop}px`;
            this.fabX = newLeft;
            this.fabY = newTop;
          };
          
          const stopDrag = () => {
            document.removeEventListener('mousemove', onDrag);
            document.removeEventListener('mouseup', stopDrag);
            if (this.isDragging) {
              setTimeout(() => { this.isDragging = false; }, 50);
              chrome.storage.local.set({ fabX: this.fabX, fabY: this.fabY });
              
              // Spring back physics
              const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
              if (faceEl) {
                faceEl.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                faceEl.style.transform = `translate(0px, 0px)`;
                setTimeout(() => { if (faceEl) faceEl.style.transition = ''; }, 400);
              }
              
              if (this.currentPetState === 5) {
                this.playSequence(['^ ^', '• •'], 300, () => this.setPetState(0));
              }
            }
          };
          
          document.addEventListener('mousemove', onDrag);
          document.addEventListener('mouseup', stopDrag);
          e.preventDefault();
        });
        
        // Window resize listener to gracefully adapt position
        this.handleResize = () => {
          if (!this.isFabVisible || !this.fabContainer) return;
          const rect = this.fabContainer.getBoundingClientRect();
          const maxLeft = window.innerWidth - rect.width;
          const maxTop = window.innerHeight - rect.height;
          
          let relX = this.fabRelX !== undefined ? this.fabRelX : (maxLeft > 0 ? rect.left / maxLeft : 0);
          let relY = this.fabRelY !== undefined ? this.fabRelY : (maxTop > 0 ? rect.top / maxTop : 0);
          
          let newLeft = relX * maxLeft;
          let newTop = relY * maxTop;
          
          if (newLeft > maxLeft) newLeft = maxLeft;
          if (newTop > maxTop) newTop = maxTop;
          if (newLeft < 0) newLeft = 0;
          if (newTop < 0) newTop = 0;
          
          this.fabContainer.style.left = `${newLeft}px`;
          this.fabContainer.style.top = `${newTop}px`;
        };
        window.addEventListener('resize', this.handleResize);
        
        // Hover Reactions
        this.fabContainer.addEventListener('mouseenter', () => {
          if (!this.isDragging && this.robotAwake && this.setPetState(4)) {
            this.playSequence(['- -', '° °'], 150);
          }
        });
        this.fabContainer.addEventListener('mouseleave', () => {
          if (this.currentPetState === 4) {
            this.currentPetState = 0;
            this.playSequence(['- -', '• •'], 150);
          }
        });
      }
      
      // Position FAB
      if (spawnRect && spawnRect.width > 0) {
        let centerX = spawnRect.left + (spawnRect.width / 2);
        let centerY = spawnRect.top + (spawnRect.height / 2);
        
        let left = centerX - (56 / 2);
        let top = centerY - (56 / 2);
        
        const maxLeft = window.innerWidth - 56;
        const maxTop = window.innerHeight - 56;
        
        if (left > maxLeft) left = maxLeft;
        if (top > maxTop) top = maxTop;
        if (left < 0) left = 0;
        if (top < 0) top = 0;
        
        this.fabRelX = maxLeft > 0 ? left / maxLeft : 0;
        this.fabRelY = maxTop > 0 ? top / maxTop : 0;
        
        this.fabContainer.style.left = `${left}px`;
        this.fabContainer.style.top = `${top}px`;
        this.fabContainer.style.display = 'flex';
        chrome.storage.local.set({ fabX: left, fabY: top, fabRelX: this.fabRelX, fabRelY: this.fabRelY });
      } else {
        chrome.storage.local.get(['fabX', 'fabY', 'fabRelX', 'fabRelY'], (result) => {
          let left = result.fabX !== undefined ? result.fabX : window.innerWidth - 80;
          let top = result.fabY !== undefined ? result.fabY : window.innerHeight - 80;
          
          const maxLeft = window.innerWidth - 56;
          const maxTop = window.innerHeight - 56;
          if (left > maxLeft) left = maxLeft;
          if (top > maxTop) top = maxTop;
          if (left < 0) left = 0;
          if (top < 0) top = 0;
          
          this.fabRelX = result.fabRelX !== undefined ? result.fabRelX : (maxLeft > 0 ? left / maxLeft : 0);
          this.fabRelY = result.fabRelY !== undefined ? result.fabRelY : (maxTop > 0 ? top / maxTop : 0);
          
          this.fabContainer.style.left = `${left}px`;
          this.fabContainer.style.top = `${top}px`;
          this.fabContainer.style.display = 'flex';
          this.startRobot();
        });
      }
      if (spawnRect && spawnRect.width > 0) this.startRobot();
      
      // Global ESC listener specifically for when FAB is visible
      if (!this.fabEscListener) {
        this.fabEscListener = (e) => {
          if (e.key.toLowerCase() === 'x' && e.altKey && !e.defaultPrevented) {
            e.preventDefault();
            this.remove();
            if (typeof exitSelectionMode === 'function') exitSelectionMode(); // safety
            if (window.EccClipboard) window.EccClipboard.showToast('Extension closed');
          }
        };
        document.addEventListener('keydown', this.fabEscListener, false); // Bubble phase
      }
    },
    
    hideFab() {
      this.stopRobot();
      this.isFabVisible = false;
      if (this.fabEscListener) {
        document.removeEventListener('keydown', this.fabEscListener, false);
        this.fabEscListener = null;
      }
      if (this.fabContainer) {
        this.fabContainer.style.setProperty('display', 'none', 'important');
      }
      if (this.container) {
        let fabLeft = 0;
        let fabTop = 0;
        if (this.fabContainer && this.fabContainer.style.left && this.fabContainer.style.top) {
          fabLeft = parseInt(this.fabContainer.style.left);
          fabTop = parseInt(this.fabContainer.style.top);
        }
        
        // Set display flex first so we can get exact dimensions
        this.container.style.setProperty('display', 'flex', 'important');
        
        const containerRect = this.container.getBoundingClientRect();
        const collapseBtn = this.container.querySelector('.ecc-overlay-collapse-btn');
        
        let offsetX = containerRect.width - 24; // Fallback top-right offset
        let offsetY = 24;
        
        if (collapseBtn) {
          const btnRect = collapseBtn.getBoundingClientRect();
          offsetX = (btnRect.left + (btnRect.width / 2)) - containerRect.left;
          offsetY = (btnRect.top + (btnRect.height / 2)) - containerRect.top;
        }
        
        // Target center of the FAB (56x56)
        const fabCenterX = fabLeft + 28;
        const fabCenterY = fabTop + 28;
        
        // Calculate the required top-left position for the container
        let left = fabCenterX - offsetX;
        let top = fabCenterY - offsetY;
        
        const maxLeft = window.innerWidth - containerRect.width - 16;
        const maxTop = window.innerHeight - containerRect.height - 16;
        
        if (left > maxLeft) left = maxLeft;
        if (top > maxTop) top = maxTop;
        if (left < 16) left = 16;
        if (top < 16) top = 16;
        
        this.container.style.left = `${left}px`;
        this.container.style.top = `${top}px`;
        chrome.storage.local.set({ popupX: left, popupY: top });
        
        // Focus the container to capture keyboard events
        setTimeout(() => {
          if (this.container) this.container.focus();
        }, 50);
      }
    },
    
    setRobotFace(faceStr) {
      if (!this.fabContainer) return;
      const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
      if (faceEl) faceEl.textContent = faceStr;
    },

    setPetState(newState) {
      if (!this.robotAwake) return false;
      // 5: DRAGGING, 4: HOVER, 3: TRACKING, 2: EASTER_EGG, 1: SPECIAL_EVENT, 0: IDLE
      if (newState <= this.currentPetState && newState !== 0) return false;
      this.currentPetState = newState;
      return true;
    },

    pickRandom(pool, historyArray, maxHistory = 5) {
      if (!pool || pool.length === 0) return null;
      let available = pool.filter(item => {
        const itemStr = Array.isArray(item) ? JSON.stringify(item) : item;
        return !historyArray.includes(itemStr);
      });
      if (available.length === 0) available = pool; // Fallback if all recently used
      
      const pick = available[Math.floor(Math.random() * available.length)];
      const pickStr = Array.isArray(pick) ? JSON.stringify(pick) : pick;
      
      historyArray.push(pickStr);
      if (historyArray.length > maxHistory) historyArray.shift();
      
      return pick;
    },

    resetIdleTimer() {
      this.lastInteractionTime = Date.now();
      if (this.currentMood === 'SLEEPY' && this.robotAwake) {
        this.currentMood = Math.random() > 0.5 ? 'HAPPY' : 'CURIOUS';
        this.playSequence(['- -', '° °', '•ᴗ•'], 250);
      }
    },

    showSpeechBubble(categoryOrText, customDuration = null) {
      if (!this.fabContainer) return;
      if (this.speechBubble) this.speechBubble.remove();
      
      const pools = {
        'Happy': ['Yay!', 'Woohoo!', 'Haha!', 'Nice!'],
        'Smile': ['Yay!', 'Woohoo!', 'Haha!', 'Nice!'],
        'Tiny Dance': ['Yay!', 'Woohoo!', 'Haha!', 'Nice!'],
        'Thinking': ['Hmm...', 'Interesting...', 'Let\'s think...', 'Maybe...'],
        'Curious': ['Really?', 'Oh?', 'Hmm?'],
        'Sleep': ['Yawn...', 'Five more minutes...', 'So sleepy...'],
        'Deep Sleep': ['Yawn...', 'Five more minutes...', 'So sleepy...'],
        'Surprise': ['Whoa!', 'Wow!', 'Didn\'t expect that!'],
        'Stretch': ['Ahhh...', 'Much better...', 'Nice stretch...'],
        'Cry': ['Sniff...', 'Oh...', '*sigh*'],
        'Laugh': ['Hehe', 'Haha', 'That\'s funny!'],
        'Confused': ['What was that?', 'Hmm...', 'Where did it go?'],
        'Playing Dead': ['Haha!', 'Got you!', 'Just kidding!', 'You believed it!'],
        'Scared': ['Yikes!', 'Eek!', 'Oh no!'],
        'Proud': ['Ta-da!', 'I did it!'],
        'Embarrassed': ['Oops...', 'Uhh...'],
        'Sneezing': ['Achoo!', 'Sniff...'],
        'Yawning': ['Yawn...', 'Sleepy...'],
        'Rest': ["I'm just resting...", "Taking a tiny break...", "Just relaxing...", "Nothing to do right now...", "Waiting for you...", "I'll be here.", "Taking a breath...", "Just chilling...", "Enjoying the view...", "Everything looks calm...", "Standing by...", "Watching quietly..."]
      };
      
      let text = categoryOrText;
      if (pools[categoryOrText]) {
        text = this.pickRandom(pools[categoryOrText], this.speechHistory, 5);
      }
      
      this.speechBubble = document.createElement('div');
      this.speechBubble.innerHTML = text;
      Object.assign(this.speechBubble.style, {
        position: 'absolute',
        top: '-35px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'var(--ecc-bg, #ffffff)',
        color: 'var(--ecc-text, #000000)',
        padding: '3px 8px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: 'bold',
        pointerEvents: 'none',
        opacity: '0',
        transition: 'opacity 0.3s ease-in-out',
        whiteSpace: 'nowrap',
        border: '1px solid var(--ecc-border, #ccc)',
        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
        zIndex: '10'
      });
      this.fabContainer.appendChild(this.speechBubble);
      
      // Trigger reflow for transition and clamping
      this.speechBubble.offsetHeight;
      
      const rect = this.speechBubble.getBoundingClientRect();
      if (rect.right > window.innerWidth) {
        this.speechBubble.style.left = 'auto';
        this.speechBubble.style.right = '0';
        this.speechBubble.style.transform = 'none';
      } else if (rect.left < 0) {
        this.speechBubble.style.left = '0';
        this.speechBubble.style.transform = 'none';
      }
      
      if (rect.top < 0) {
        this.speechBubble.style.top = 'auto';
        this.speechBubble.style.bottom = '-35px';
      }
      
      this.speechBubble.style.opacity = '1';
      
      const displayDuration = customDuration || 2000;
      
      setTimeout(() => {
        if (this.speechBubble) {
          this.speechBubble.style.opacity = '0';
          setTimeout(() => {
            if (this.speechBubble) this.speechBubble.remove();
            this.speechBubble = null;
          }, 300);
        }
      }, displayDuration);
    },

    playSequence(sequence, duration, onComplete) {
      if (this.robotSequenceTimeout) clearTimeout(this.robotSequenceTimeout);
      let step = 0;
      this.faceLock = true; // Engage transition lock
      
      const play = () => {
        if (!this.fabContainer) return;
        if (step < sequence.length) {
          this.setRobotFace(sequence[step]);
          step++;
          this.robotSequenceTimeout = setTimeout(play, duration);
        } else {
          this.robotSequenceTimeout = null; // Mark sequence as finished
          if (onComplete) onComplete();
          
          // Release transition lock 300ms after final frame settles
          setTimeout(() => {
            if (!this.robotSequenceTimeout) this.faceLock = false;
          }, 300);
        }
      };
      play();
    },

    startRobot() {
      this.stopRobot(); // Clean up any existing state
      this.robotAwake = false;
      this.currentPetState = 0;
      this.setRobotFace(' '); // Inactive initially
      this.mouseSpamCounter = 0;
      this.isInterestedInCursor = false;
      this.speechHistory = [];
      
      chrome.storage.local.get(['hasPlayedHeccoIntro'], (result) => {
        if (result.hasPlayedHeccoIntro) {
          this.hasPlayedIntro = true;
          this.isResuming = true;
        }
        
        if (this.isResuming) {
          // Resume from previous state immediately
          this.robotAwake = true;
          this.triggerEventLoop();
          this.triggerMoodLoop();
          this.triggerBlinkLoop();
          this.startMouseTracking();
        } else {
          // Step 1 & 2: Wait exactly 10 seconds, then wake up
          this.robotWakeTimeout = setTimeout(() => {
            if (!this.fabContainer) return;
            
            const tryWake = () => {
              if (this.isDragging) {
                setTimeout(tryWake, 500);
                return;
              }
              this.robotAwake = true; // Must be true so playSequence/setPetState work normally
              
              if (!this.hasPlayedIntro) {
                this.playSequence(['- -', '~ ~', '• •', '^ ^'], 300, () => {
                  if (this.setPetState(1)) {
                    const grad = "background: linear-gradient(135deg, #2563eb 0%, #2563eb 60%, #10b981 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;";
                    const solid = "-webkit-text-fill-color: var(--ecc-text, #000000); color: var(--ecc-text, #000000); font-weight: bold; background: none;";
                    const introPhrases = [
                      'Ahh...',
                      'Hi!',
                      `I'm <span style='${grad}'>Hecco</span>.`,
                      `<span style='${grad}'>H<span style='${solid}'>TML </span>E<span style='${solid}'>lement </span>C<span style='${solid}'>SS </span>Co<span style='${solid}'>pier.</span></span>`,
                      `Your little draggable <span style="${grad}">companion.</span>`
                    ];
                    let idx = 0;
                    const playNext = () => {
                      // Completely stopped (hide/close)
                      if (!this.robotAwake) return; 
                      
                      // Interrupted by state change (e.g., user dragged Hecco)
                      if (this.currentPetState !== 1) {
                        this.triggerEventLoop();
                        this.triggerMoodLoop();
                        this.triggerBlinkLoop();
                        this.startMouseTracking();
                        if (this.speechBubble) { this.speechBubble.remove(); this.speechBubble = null; }
                        return;
                      }

                      if (idx < introPhrases.length) {
                        const text = introPhrases[idx];
                        // Strip HTML tags to calculate actual text length for dynamic duration
                        const cleanText = text.replace(/<[^>]*>?/gm, '');
                        // Minimum 2000ms, max based on text length (200ms per character for slower reading)
                        const duration = Math.max(2000, cleanText.length * 200);
                        this.showSpeechBubble(text, duration);
                        idx++;
                        this.introTimeout = setTimeout(playNext, duration + 400); 
                      } else {
                        // Successfully completed without interruption
                        this.hasPlayedIntro = true;
                        this.isResuming = true;
                        chrome.storage.local.set({ hasPlayedHeccoIntro: true });
                        this.playSequence(['• •'], 300, () => {
                          this.setPetState(0);
                          this.triggerEventLoop();
                          this.triggerMoodLoop();
                          this.triggerBlinkLoop();
                          this.startMouseTracking();
                        });
                      }
                    };
                    playNext();
                  }
                });
              } else {
                this.isResuming = true;
                this.playSequence(['- -', '~ ~', '• •', '^ ^', '• •'], 300, () => {
                  this.triggerEventLoop();
                  this.triggerMoodLoop();
                  this.triggerBlinkLoop();
                  this.startMouseTracking();
                });
              }
            };
            tryWake();
          }, 10000);
        }
      });
    },

    triggerBlinkLoop() {
      if (!this.fabContainer) return;
      if (this.robotBlinkTimeout) clearTimeout(this.robotBlinkTimeout);
      
      this.robotBlinkTimeout = setTimeout(() => {
        if (!this.robotAwake) return;
        
        // Only blink if completely idle, not dragging, no animations playing, and transition lock released
        if (this.currentPetState === 0 && !this.isDragging && !this.robotSequenceTimeout && !this.faceLock) {
          const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
          if (faceEl && faceEl.textContent === ' ') return; // Never interrupt Rest
          if (faceEl) {
            const currentFace = faceEl.textContent;
            if (currentFace === '• •' || currentFace === ' ') {
              const blinks = [
                ['- -', currentFace], // normal blink
                ['- -', currentFace, '- -', currentFace], // double blink
                ['. .', currentFace], // close eyes briefly (breathe)
                ['o •', currentFace], // glance left
                ['• o', currentFace], // glance right
                ['° •', currentFace]  // slightly tilt eyes
              ];
              
              const rand = Math.random();
              let sequence;
              if (rand < 0.80) sequence = blinks[0]; // 80% single blink
              else if (rand < 0.90) sequence = blinks[1]; // 10% double blink
              else {
                // 10% for other natural eye movements
                sequence = blinks[2 + Math.floor(Math.random() * 4)];
              }
              
              this.playSequence(sequence, 150);
            }
          }
        }
        
        // Always reschedule to check again later
        this.triggerBlinkLoop();
      }, 2000 + Math.random() * 3000);
    },

    triggerMoodLoop() {
      if (!this.fabContainer) return;
      if (this.robotMoodTimeout) clearTimeout(this.robotMoodTimeout);
      
      this.robotMoodTimeout = setTimeout(() => {
        if (!this.robotAwake) return;
        
        const moods = ['CALM', 'HAPPY', 'CURIOUS', 'SLEEPY'];
        let newMood = moods[Math.floor(Math.random() * moods.length)];
        while (newMood === this.currentMood) {
          newMood = moods[Math.floor(Math.random() * moods.length)];
        }
        this.currentMood = newMood;
        
        this.triggerMoodLoop();
      }, 20000 + Math.random() * 40000); // 20-60s
    },

    triggerEventLoop() {
      if (!this.fabContainer) return;
      if (this.robotIdleTimeout) clearTimeout(this.robotIdleTimeout);
      
      this.robotIdleTimeout = setTimeout(() => {
        if (!this.robotAwake) return;
        
        // If busy (dragging or mid-animation), just quietly reschedule without stopping the loop
        if (this.isDragging || this.currentPetState > 0) {
          this.triggerEventLoop();
          return;
        }
        
        if (this.pendingWakeUp) {
          this.pendingWakeUp = false;
          if (this.setPetState(1)) {
            this.playSequence(['- -', '~ ~', '• •', '^ ^', '• •'], 350, () => {
              if (Math.random() < 0.35) this.showSpeechBubble('Wake Up');
              setTimeout(() => { 
                if (this.currentPetState === 1) this.playSequence(['• •'], 300, () => this.setPetState(0));
              }, 5000 + Math.random() * 3000);
            });
          }
          this.triggerEventLoop();
          return;
        }

        const rand = Math.random();
        let shouldPlayAnimation = false;
        
        if (this.currentMood === 'SLEEPY') {
          if (rand < 0.6) {
            // 60% Sleepy Idle (Rest < >)
            const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
            if (faceEl && faceEl.textContent !== ' ') this.playSequence([' '], 250);
          } else {
            shouldPlayAnimation = true;
          }
        } else if (this.currentMood === 'HAPPY') {
          if (rand < 0.60) {
            shouldPlayAnimation = true;
          } else {
            const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
            if (faceEl && faceEl.textContent !== '• •') this.playSequence(['• •'], 250);
          }
        } else if (this.currentMood === 'CURIOUS') {
          if (rand < 0.40) {
            // 40% Interest in Cursor
            this.isInterestedInCursor = true;
            if (this.setPetState(3)) {
              this.setRobotFace('• •');
              setTimeout(() => { this.isInterestedInCursor = false; if (this.currentPetState === 3) this.setPetState(0); }, 6000);
            }
          } else if (rand < 0.80) {
            shouldPlayAnimation = true;
          } else {
            const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
            if (faceEl && faceEl.textContent !== '• •') this.playSequence(['• •'], 250);
          }
        } else {
          // CALM MOOD
          if (rand < 0.20) {
            shouldPlayAnimation = true;
          } else {
            // 80% Idle Resting (Switch between • • and < >)
            const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
            if (faceEl) {
              const currentFace = faceEl.textContent;
              const targetFace = Math.random() > 0.5 ? '• •' : ' ';
              if (currentFace !== targetFace) {
                this.playSequence([targetFace], 250);
              }
            }
          }
        }
        
        if (shouldPlayAnimation && this.setPetState(1)) {
          // Refill playlist if empty
          if (this.animationPlaylist.length === 0) {
            this.shufflePlaylist();
          }
          
          // Pop the next animation
          const anim = this.animationPlaylist.pop();
          
          if (anim.id === 'Sleep' || anim.id === 'Deep Sleep') {
            this.pendingWakeUp = true;
          }
          
          this.playSequence(anim.frames, 700, () => {
            if (anim.id === 'Rest') {
              if (Math.random() < 0.25) { // 25% chance
                const restDelay = 800 + Math.random() * 400; // 800-1200ms
                setTimeout(() => {
                  // Only speak if still resting and not interrupted
                  if (this.currentPetState === 1 && !this.isDragging) {
                    this.showSpeechBubble(anim.id);
                  }
                }, restDelay);
              }
            } else if (Math.random() < 0.30) {
              if (anim.id === 'Playing Dead') {
                setTimeout(() => { this.showSpeechBubble(anim.id); }, 500);
              } else {
                this.showSpeechBubble(anim.id);
              }
            }
            setTimeout(() => { 
              if (this.currentPetState === 1) {
                // Ensure correct idle face based on mood
                const idleFace = (this.currentMood === 'SLEEPY' || this.pendingWakeUp) ? '~ ~' : '• •';
                this.playSequence([idleFace], 300, () => this.setPetState(0));
              }
            }, 5000 + Math.random() * 3000); // 5-8s natural duration
          });
        }
        
        // Exactly 10-second intervals for personality engine
        this.triggerEventLoop();
      }, 10000);
    },

    startMouseTracking() {
      if (this.robotMouseListener) return;
      
      let rafId = null;
      this.robotMouseListener = (e) => {
        if (!this.robotAwake || this.isDragging || !this.fabContainer) return;
        
        const rect = this.fabContainer.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        
        const now = Date.now();
        if (this.lastMouseX !== undefined) {
          const mdx = e.clientX - this.lastMouseX;
          const mdy = e.clientY - this.lastMouseY;
          const mdist = Math.sqrt(mdx*mdx + mdy*mdy);
          const timeDelta = now - this.lastMouseTime;
          if (timeDelta > 0) {
            const speed = mdist / timeDelta;
            if (speed > 4.5 && Math.random() < 0.05) {
              if (this.setPetState(2)) {
                this.isInterestedInCursor = false;
                
                const recoveries = [
                  ['@ @', '• -', '• •'],
                  ['@ @', '- •', '• •'],
                  ['@ @', 'x x', '• •']
                ];
                const selectedRecovery = recoveries[Math.floor(Math.random() * recoveries.length)];
                const dizzySeq = ['@ @', '@ @', '  ', '@ @'].concat(selectedRecovery); // head shake
                
                this.playSequence(dizzySeq, 500, () => {
                  if (this.currentPetState === 2) this.setPetState(0);
                });
                
                // Progressive Speech
                const speechOptions = [
                  ['Aw...', 'Aww...', 'Awww...'],
                  ['Whoa...', 'Too fast...', 'Give me a second...']
                ];
                const selectedSpeech = speechOptions[Math.floor(Math.random() * speechOptions.length)];
                
                this.showSpeechBubble(selectedSpeech[0], 1500);
                setTimeout(() => {
                  this.showSpeechBubble(selectedSpeech[1], 1500);
                  setTimeout(() => {
                    this.showSpeechBubble(selectedSpeech[2], 2000);
                  }, 1800);
                }, 1800);
              }
            }
          }
        }
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        this.lastMouseTime = now;
        
        // Over-tracking check (dizzy if mouse spammed near face)
        if (dist < 100) {
          this.mouseSpamCounter = (this.mouseSpamCounter || 0) + 1;
          if (this.mouseSpamCounter > 150) { // ~2 seconds of continuous shaking
            this.mouseSpamCounter = 0;
            if (this.setPetState(2)) {
              this.isInterestedInCursor = false;
              this.playSequence(['@ @', '@ @', 'x x', 'x x', 'x x', '- -', '- -', '• •', '•ᴗ•', '• •'], 600, () => {
                if (this.currentPetState === 2) this.setPetState(0);
              });
            }
          }
        } else {
          this.mouseSpamCounter = Math.max(0, (this.mouseSpamCounter || 0) - 2);
        }
        
        // Only track if interested
        if (!this.isInterestedInCursor && this.currentPetState !== 3) return;
        
        if (this.setPetState(3)) {
          this.setRobotFace('• •'); // Eyes open for tracking
        }
        
        // Reset tracking state timeout
        if (this.trackingTimeout) clearTimeout(this.trackingTimeout);
        this.trackingTimeout = setTimeout(() => {
          if (this.currentPetState === 3) this.currentPetState = 0;
        }, 1500);
        
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          if (this.currentPetState !== 3) return; // Only move eyes if still tracking
          const rect = this.fabContainer.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          
          const dx = e.clientX - centerX;
          const dy = e.clientY - centerY;
          
          // Max eye movement range (subtle tracking)
          const targetEyeX = Math.max(-2, Math.min(2, dx * 0.01));
          const targetEyeY = Math.max(-2, Math.min(2, dy * 0.01));
          
          // Smooth interpolation (lerp)
          this.currentEyeX = this.currentEyeX || 0;
          this.currentEyeY = this.currentEyeY || 0;
          this.currentEyeX += (targetEyeX - this.currentEyeX) * 0.15;
          this.currentEyeY += (targetEyeY - this.currentEyeY) * 0.15;
          
          const faceEl = this.fabContainer.querySelector('.ecc-fab-face');
          if (faceEl) {
            faceEl.style.transform = `translate(${this.currentEyeX}px, ${this.currentEyeY}px)`;
          }
        });
      };
      
      document.addEventListener('mousemove', this.robotMouseListener);
    },

    stopRobot() {
      this.robotAwake = false;
      this.currentPetState = 0;
      this.speechHistory = [];
      if (this.speechBubble) this.speechBubble.remove();
      if (this.robotWakeTimeout) clearTimeout(this.robotWakeTimeout);
      if (this.robotIdleTimeout) clearTimeout(this.robotIdleTimeout);
      if (this.robotMoodTimeout) clearTimeout(this.robotMoodTimeout);
      if (this.robotBlinkTimeout) clearTimeout(this.robotBlinkTimeout);
      if (this.robotSequenceTimeout) clearTimeout(this.robotSequenceTimeout);
      if (this.trackingTimeout) clearTimeout(this.trackingTimeout);
      
      if (this.robotMouseListener) {
        document.removeEventListener('mousemove', this.robotMouseListener);
        this.robotMouseListener = null;
      }
    },

    remove() {
      this.stopRobot();
      if (this.fabEscListener) {
        document.removeEventListener('keydown', this.fabEscListener, false);
        this.fabEscListener = null;
      }
      if (this.handleResize) {
        window.removeEventListener('resize', this.handleResize);
        this.handleResize = null;
      }
      if (this.container) {
        this.container.remove();
        this.container = null;
      }
      if (this.fabContainer) {
        this.fabContainer.remove();
        this.fabContainer = null;
      }
      this.selectedElement = null;
      this.isVisible = false;
      this.isFabVisible = false;
      this.isDragging = false;
    }
  };
})();
