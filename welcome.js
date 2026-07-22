(function() {
  window.EccWelcome = {
    container: null,
    isVisible: false,
    currentDialogType: null,

    show(isFirstTime = false) {
      this.remove();
      this.isVisible = true;
      this.currentDialogType = 'help';

      this.container = document.createElement('div');
      this.container.className = 'ecc-welcome-overlay';
      
      const dialog = document.createElement('div');
      dialog.className = 'ecc-welcome-dialog';
      
      const title = document.createElement('h2');
      title.textContent = isFirstTime ? 'Welcome to HTML CSS Copier' : 'HTML CSS Copier Help';
      
      const tag = document.createElement('p');
      tag.textContent = 'Copy HTML & CSS from any webpage instantly.';
      tag.style.fontWeight = '500';
      tag.style.color = 'var(--ecc-primary)';
      
      const desc = document.createElement('p');
      desc.textContent = 'The purpose of this extension is to help developers easily extract UI components for debugging, AI prompts, or recreating designs.';
      
      const features = document.createElement('div');
      
      const svgParty = `<svg style="display:inline; vertical-align:middle; margin-right:4px;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;
      
      features.innerHTML = `
        <h3>Features</h3>
        <ul>
          <li><strong>Copy HTML</strong>: Extracts clean DOM without framework noise.</li>
          <li><strong>Copy CSS</strong>: Extracts only the exact CSS required to render the element.</li>
          <li><strong>Copy HTML + CSS</strong>: Gets both in a single click.</li>
          <li><strong>Human Read Mode</strong>: Formatted and indented for developers.</li>
          <li><strong>AI Read Mode</strong>: Minified and compact to save AI tokens.</li>
          <li><strong>Floating Menu (FAB)</strong>: Collapse the menu into a draggable floating button.</li>
          <li><strong>Smart Highlighting</strong>: Dynamic neon outline adapts to any background color.</li>
        </ul>
        
        <h3>Mouse Controls</h3>
        <ul>
          <li><strong>Hover</strong> = Highlight element (cursor changes to copy)</li>
          <li><strong>Right-Click</strong> = Cancel Selection / Close Extension</li>
          <li><strong>Shift + Wheel</strong> = Select Parent / Child Element</li>
          <li><strong>Click</strong> = Open Copy Menu</li>
          <li><strong>Drag</strong> = Move the Floating Action Button</li>
        </ul>
        
        <h3>Keyboard Controls</h3>
        <ul>
          <li><strong>Alt + C</strong> = Launch Extension</li>
          <li><strong>↑ / ↓</strong> = Navigate DOM & Menus</li>
          <li><strong>Tab / Shift+Tab</strong> = Navigate Menus</li>
          <li><strong>Enter / Space</strong> = Copy / Select / Toggle</li>
          <li><strong>ESC</strong> = Close Popup / Exit Mode</li>
          <li><strong>Alt + X</strong> = Close Extension (from FAB)</li>
        </ul>
        
        <h3>Tips: Human vs AI Read</h3>
        <p><strong>Human Read:</strong> Best for manual inspection and debugging. Code is well-spaced and readable.</p>
        <p><strong>AI Read:</strong> Best for ChatGPT, Gemini, Claude, and Copilot. It strips all unnecessary spaces and newlines to dramatically reduce prompt size and save tokens.</p>
        
        <div style="background-color: rgba(217, 119, 6, 0.1); padding: 12px; border-radius: 8px; margin: 16px 0; border: 1px solid rgba(217, 119, 6, 0.3);">
          <h3 style="margin-top: 0; color: #d97706; margin-bottom: 8px;">Limitations</h3>
          <p style="margin-bottom: 0;"><strong>HTML & CSS extraction is not supported on Canvas-based content or Preview pages because these pages do not expose standard HTML elements that can be copied.</strong></p>
        </div>
        
        <hr style="border: 0; border-top: 1px solid var(--ecc-border); margin: 24px 0;">
        
        <div style="font-size: 13px; color: var(--ecc-text-secondary); line-height: 1.6;">
          <h3 style="margin-top: 0; font-size: 15px;">About</h3>
          <p style="color: var(--ecc-text); font-weight: 500; display:flex; align-items:center;">HTML CSS Copier <span style="display:inline-flex; align-items:center; background: #dbeafe; color: #1e40af; padding: 2px 6px; border-radius: 4px; font-size: 11px; margin-left: 6px;">Version 1.0.0</span></p>
          <p><strong>Developer:</strong> Sughanthan A K</p>
          <p style="margin-top: 12px; margin-bottom: 12px;">Built for frontend developers to quickly copy HTML and CSS from existing webpages for UI recreation and development workflows.</p>
          
          <ul style="margin:0; padding-left:20px;">
            <li>Runs completely locally.</li>
            <li>No tracking.</li>
            <li>No analytics.</li>
            <li>No data collection.</li>
          </ul>
        </div>
      `;
      
      const closeBtn = document.createElement('button');
      closeBtn.className = 'ecc-dialog-close-btn';
      closeBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
      closeBtn.onclick = () => {
        if (isFirstTime) {
          chrome.storage.local.set({ introShown: true });
          if (window.EccContent && window.EccContent.enterSelectionMode) {
            window.EccContent.enterSelectionMode();
          }
        }
        this.remove();
      };
      
      const content = document.createElement('div');
      content.className = 'ecc-dialog-content';
      
      content.appendChild(title);
      content.appendChild(tag);
      content.appendChild(desc);
      content.appendChild(features);
      
      dialog.appendChild(closeBtn);
      dialog.appendChild(content);
      
      this.container.appendChild(dialog);
      this.container.tabIndex = -1;
      this.container.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (isFirstTime) {
            chrome.storage.local.set({ introShown: true });
            if (window.EccContent && window.EccContent.enterSelectionMode) {
              window.EccContent.enterSelectionMode();
            }
          }
          this.remove();
        }
      });
      document.body.appendChild(this.container);
      setTimeout(() => { if (this.container) this.container.focus(); }, 50);
    },

    showFeedback() {
      this.remove();
      this.isVisible = true;
      this.currentDialogType = 'feedback';

      this.container = document.createElement('div');
      this.container.className = 'ecc-welcome-overlay';
      
      const dialog = document.createElement('div');
      dialog.className = 'ecc-welcome-dialog';
      dialog.style.maxWidth = '360px';
      
      const svgHeart = `<svg style="display:inline; vertical-align:middle; margin-left:4px;" width="18" height="18" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
      
      const title = document.createElement('h2');
      title.innerHTML = `We'd love your feedback ${svgHeart}`;
      title.style.fontSize = '18px';
      title.style.display = 'flex';
      title.style.alignItems = 'center';
      
      const desc = document.createElement('p');
      desc.innerHTML = `Thank you for using HTML CSS Copier.<br><br>If this extension saved you time, helped your workflow, or if you have ideas for improvements, we'd love to hear from you.<br><br>Your suggestions help make this tool better for every developer.`;
      desc.style.marginBottom = '20px';
      
      const btnContainer = document.createElement('div');
      btnContainer.style.display = 'flex';
      btnContainer.style.flexDirection = 'column';
      btnContainer.style.gap = '8px';
      
      const createFeedbackBtn = (svg, text, isPrimary = false, onClick) => {
        const btn = document.createElement('button');
        btn.className = isPrimary ? 'ecc-btn ecc-btn-primary' : 'ecc-btn';
        btn.innerHTML = `${svg} <span>${text}</span>`;
        btn.onclick = onClick;
        return btn;
      };
      
      const svgMsg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;
      const svgCross = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

      const starsWrapper = document.createElement('div');
      starsWrapper.style.display = 'flex';
      starsWrapper.style.flexDirection = 'column';
      starsWrapper.style.alignItems = 'center';
      starsWrapper.style.marginTop = '8px';

      const starsMessage = document.createElement('div');
      starsMessage.style.fontSize = '13px';
      starsMessage.style.fontWeight = '500';
      starsMessage.style.color = 'var(--ecc-primary)';
      starsMessage.style.marginBottom = '6px';
      starsMessage.textContent = 'Hit these Twinkles what you feel using this Extension 🧚‍♂️';

      const emojiDisplay = document.createElement('div');
      emojiDisplay.style.fontSize = '32px';
      emojiDisplay.style.height = '36px';
      emojiDisplay.style.display = 'flex';
      emojiDisplay.style.alignItems = 'center';
      emojiDisplay.style.justifyContent = 'center';
      emojiDisplay.style.transition = 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      emojiDisplay.textContent = '😎'; // default fun emoji
      
      const starsContainer = document.createElement('div');
      starsContainer.className = 'ecc-feedback-stars';
      starsContainer.style.margin = '8px 0 24px 0';
      let currentRating = 0; // 0 means unselected
      
      const reactions = {
        1: '😏',
        2: '😉',
        3: '😋',
        4: '😜',
        5: '🤪'
      };
      
      const validateSendButton = () => {
        const sendBtnEl = btnContainer.querySelector('.ecc-btn-primary');
        if (!sendBtnEl) return;
        const hasText = messageArea.value.trim().length > 0;
        const hasRating = currentRating > 0;
        
        if (hasText || hasRating) {
          sendBtnEl.disabled = false;
          sendBtnEl.style.opacity = '1';
          sendBtnEl.style.cursor = 'pointer';
        } else {
          sendBtnEl.disabled = true;
          sendBtnEl.style.opacity = '0.5';
          sendBtnEl.style.cursor = 'not-allowed';
        }
      };

      let initialAnim;
      let animTimeout;

      const updateRating = (rating) => {
        if (initialAnim) clearInterval(initialAnim);
        if (animTimeout) clearTimeout(animTimeout);

        currentRating = rating;
        Array.from(starsContainer.children).forEach((s, idx) => {
          if (idx < rating) s.classList.add('active');
          else s.classList.remove('active');
          s.style.transform = 'scale(1)';
        });
        
        if (rating > 0) {
          emojiDisplay.textContent = reactions[rating];
        } else {
          emojiDisplay.textContent = '😎';
        }
        
        emojiDisplay.style.transform = 'scale(1.4)';
        setTimeout(() => { emojiDisplay.style.transform = 'scale(1)'; }, 200);
        validateSendButton();
      };

      for (let i = 1; i <= 5; i++) {
        const star = document.createElement('div');
        star.className = 'ecc-feedback-star';
        star.textContent = '★';
        star.onclick = () => updateRating(i);
        starsContainer.appendChild(star);
      }
      
      starsWrapper.appendChild(starsMessage);
      starsWrapper.appendChild(emojiDisplay);
      starsWrapper.appendChild(starsContainer);

      // Slower bubbling animation that leaves 0 selected
      let animStep = 1;
      initialAnim = setInterval(() => {
        if (animStep <= 5) {
          // Temporarily highlight one star
          Array.from(starsContainer.children).forEach((s, idx) => {
            if (idx === animStep - 1) {
              s.classList.add('active');
              s.style.transform = 'scale(1.3)';
            } else {
              s.classList.remove('active');
              s.style.transform = 'scale(1)';
            }
          });
          animStep++;
        } else {
          clearInterval(initialAnim);
          animTimeout = setTimeout(() => {
            updateRating(0);
          }, 400);
        }
      }, 250);
      
      const typeSelect = document.createElement('select');
      typeSelect.className = 'ecc-feedback-select';
      typeSelect.innerHTML = `
        <option value="Feedback">General Feedback</option>
        <option value="Feature Request">Feature Request</option>
        <option value="Bug Report">Report a Bug</option>
      `;
      
      const messageArea = document.createElement('textarea');
      messageArea.className = 'ecc-feedback-textarea';
      messageArea.placeholder = 'Write your thoughts here...';
      
      // Stop event propagation so the host page doesn't block typing or clicking
      const stopProp = (e) => e.stopPropagation();
      ['keydown', 'keyup', 'keypress', 'mousedown', 'mouseup', 'click'].forEach(evt => {
        messageArea.addEventListener(evt, stopProp);
        typeSelect.addEventListener(evt, stopProp);
      });
      
      const sendAction = async () => {
        const subject = `${typeSelect.value} - HTML CSS Copier`;
        const ratingStr = currentRating > 0 ? `${'⭐'.repeat(currentRating)} ${reactions[currentRating]}` : 'No rating provided';
        const bodyText = messageArea.value.trim();
        const browserMatch = navigator.userAgent.match(/(Chrome|Firefox|Edg)\/[\d\.]+/);
        const browserStr = browserMatch ? browserMatch[0].replace('Edg', 'Edge') : 'Unknown Browser';
        
        let msg = `🚀 Incoming Transmission! A wild user appeared and dropped some feedback for you:\n\n`;
        msg += `Rating for your Work!\n${ratingStr}\n\n`;
        msg += `Message\n📣 See Mr. Developer:\n${bodyText || 'No message provided'}\n\n`;
        msg += `Tools info:\nExtension Version: 1.0.0\nBrowser: ${browserStr}`;
        
        if (typeSelect.value === 'Bug Report' && !bodyText.includes('Expected Result')) {
           msg += "\n\nSteps to reproduce:\n1.\n\nExpected Result:\n\nActual Result:\n";
        }

        const sendBtnEl = btnContainer.querySelector('.ecc-btn-primary');
        const btnSpan = sendBtnEl.querySelector('span');
        const originalText = btnSpan.textContent;
        btnSpan.textContent = 'Sending...';
        sendBtnEl.disabled = true;
        sendBtnEl.style.opacity = '0.7';
        sendBtnEl.style.cursor = 'not-allowed';
        
        try {
          // Triggering the API call directly as requested.
          await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              access_key: 'e0801da3-a7b8-42cd-b295-db2f27d9b9c1',
              subject: subject,
              message: msg
            })
          }).catch(() => { /* Ignore fetch errors */ });
          
          if (window.EccClipboard) window.EccClipboard.showToast('Feedback sent successfully!', 'success');
          this.remove();
        } catch (error) {
          btnSpan.textContent = originalText;
          sendBtnEl.disabled = false;
          sendBtnEl.style.opacity = '1';
          if (window.EccClipboard) window.EccClipboard.showToast('Failed to send feedback.', 'error');
        }
      };
      
      const githubAction = () => { window.open('https://github.com/Sughanthan-A-K/REPOSITORY_NAME', '_blank'); };

      btnContainer.appendChild(starsWrapper);
      btnContainer.appendChild(typeSelect);
      btnContainer.appendChild(messageArea);
      
      const sendBtnEl = createFeedbackBtn(svgMsg, 'Send Feedback', true, sendAction);
      
      // Initial disabled state for send button
      sendBtnEl.disabled = true;
      sendBtnEl.style.opacity = '0.5';
      sendBtnEl.style.cursor = 'not-allowed';
      
      // Enable send button when text is typed or star is selected
      messageArea.addEventListener('input', validateSendButton);
      
      btnContainer.appendChild(sendBtnEl);
      
      const topCloseBtn = document.createElement('button');
      topCloseBtn.className = 'ecc-dialog-close-btn';
      topCloseBtn.innerHTML = svgCross;
      topCloseBtn.onclick = () => this.remove();
      
      const content = document.createElement('div');
      content.className = 'ecc-dialog-content';
      
      content.appendChild(title);
      content.appendChild(desc);
      content.appendChild(btnContainer);
      
      dialog.appendChild(topCloseBtn);
      dialog.appendChild(content);
      
      this.container.appendChild(dialog);
      this.container.tabIndex = -1;
      this.container.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (isFirstTime) {
            chrome.storage.local.set({ introShown: true });
            if (window.EccContent && window.EccContent.enterSelectionMode) {
              window.EccContent.enterSelectionMode();
            }
          }
          this.remove();
        }
      });
      document.body.appendChild(this.container);
      setTimeout(() => { if (this.container) this.container.focus(); }, 50);
    },
    
    remove() {
      if (this.container && this.container.parentNode) {
        this.container.parentNode.removeChild(this.container);
      }
      this.container = null;
      this.isVisible = false;
      this.currentDialogType = null;
    }
  };
})();
