(function() {
  window.EccClipboard = {
    copy(text, successMessage) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(() => {
            this.showToast(successMessage, 'success');
          }).catch(() => {
            this.fallbackCopyTextToClipboard(text, successMessage);
          });
        } else {
          this.fallbackCopyTextToClipboard(text, successMessage);
        }
      } catch (err) {
        this.showToast('Copy failed. Your browser may block clipboard access.', 'error');
      }
    },

    fallbackCopyTextToClipboard(text, successMessage) {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand('copy');
        if (successful) {
          this.showToast(successMessage, 'success');
        } else {
          this.showToast('Copy failed via fallback method.', 'error');
        }
        document.body.removeChild(textArea);
      } catch (err) {
        this.showToast('Copy completely failed.', 'error');
      }
    },

    currentToast: null,

    showToast(message, type = 'success') {
      if (this.currentToast && this.currentToast.parentNode) {
        this.currentToast.remove();
      }
      
      const toast = document.createElement('div');
      this.currentToast = toast;
      toast.className = 'ecc-toast';
      toast.style.display = 'flex';
      toast.style.alignItems = 'center';
      toast.style.gap = '8px';
      
      const svgSuccess = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
      const svgError = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
      
      const icon = type === 'success' ? svgSuccess : svgError;
      toast.innerHTML = `${icon} <span>${message}</span>`;
      
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (toast.parentNode) {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.3s ease';
          setTimeout(() => {
            if (toast.parentNode) {
               toast.parentNode.removeChild(toast);
            }
          }, 300);
        }
      }, 2000);
    }
  };
})();
