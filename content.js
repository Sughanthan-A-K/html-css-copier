(function() {
  if (window.eccContentScriptLoaded) return;
  window.eccContentScriptLoaded = true;

  let isSelectionMode = false;
  let hoveredElement = null;
  let selectedElement = null;
  let ancestorChain = [];
  let currentLevel = 0;
  let isWheeling = false;
  let isReselecting = false;

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "toggleSelectionMode") {
      chrome.storage.local.set({ isEccActive: true });
      chrome.storage.local.get(['introShown'], function(result) {
        if (!result.introShown && window.EccWelcome) {
          window.EccWelcome.show(true);
        } else {
          if (isSelectionMode) exitSelectionMode();
          else enterSelectionMode();
        }
      });
    }
  });

  window.EccContent = {
    enterSelectionMode: () => {
      if (!isSelectionMode) {
        enterSelectionMode();
        if (window.EccClipboard) {
          window.EccClipboard.showToast('Selection mode is activated.');
        }
      }
    }
  };

  function enterSelectionMode() {
    isSelectionMode = true;
    document.body.style.cursor = 'crosshair';
    document.addEventListener('mouseover', handleMouseOver, true);
    document.addEventListener('mouseout', handleMouseOut, true);
    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('wheel', handleWheel, { capture: true, passive: false });
    
    if (window.EccOverlay) window.EccOverlay.remove();
    if (window.EccTooltip) window.EccTooltip.showHint();
  }

  window.EccCancelSelection = () => {
    exitSelectionMode();
    if (window.EccClipboard) window.EccClipboard.showToast('Selection cancelled');
  };

  window.EccReselect = () => {
    if (window.EccOverlay) {
      window.EccPreviousState = {
        selectedElement: window.EccOverlay.selectedElement,
        containerLeft: window.EccOverlay.container ? window.EccOverlay.container.style.left : null,
        containerTop: window.EccOverlay.container ? window.EccOverlay.container.style.top : null
      };
      window.EccOverlay.remove();
    }
    isReselecting = true;
    enterSelectionMode();
    if (window.EccClipboard) window.EccClipboard.showToast('Ready to reselect (ESC to cancel)');
  };

  function exitSelectionMode() {
    isSelectionMode = false;
    document.body.style.cursor = '';
    document.removeEventListener('mouseover', handleMouseOver, true);
    document.removeEventListener('mouseout', handleMouseOut, true);
    document.removeEventListener('mousemove', handleMouseMove, true);
    document.removeEventListener('click', handleClick, true);
    document.removeEventListener('contextmenu', handleContextMenu, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    document.removeEventListener('wheel', handleWheel, true);
    
    if (hoveredElement) {
      hoveredElement.classList.remove('ecc-hover-highlight');
      hoveredElement.style.removeProperty('--ecc-dynamic-outline');
      hoveredElement = null;
    }
    ancestorChain = [];
    currentLevel = 0;
    
    if (window.EccTooltip) window.EccTooltip.hide();
    
    // Do not call EccOverlay.remove() here, as this function is now strictly for exiting selection mode
  }
  
  function buildAncestorChain(target) {
    const chain = [];
    let current = target;
    while (current && current !== document) {
      chain.push(current);
      if (current.tagName.toLowerCase() === 'html') break;
      current = current.parentNode;
    }
    return chain;
  }
  
  function updateHighlight() {
    if (hoveredElement) {
      hoveredElement.classList.remove('ecc-hover-highlight');
      hoveredElement.style.removeProperty('--ecc-dynamic-outline');
    }
    
    hoveredElement = ancestorChain[currentLevel];
    if (hoveredElement) {
      // Calculate opposite color
      let current = hoveredElement;
      let bg = '';
      while (current && current !== document) {
        bg = window.getComputedStyle(current).backgroundColor;
        if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
          break;
        }
        current = current.parentNode;
      }
      
      let outlineColor = 'var(--ecc-primary)';
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (match) {
          const r = parseInt(match[1]);
          const g = parseInt(match[2]);
          const b = parseInt(match[3]);
          
          let invR = 255 - r;
          let invG = 255 - g;
          let invB = 255 - b;
          
          let max = Math.max(invR, invG, invB);
          let min = Math.min(invR, invG, invB);
          
          // If the inverted color is too gray (low saturation), force a vibrant neon color
          if (max - min < 40) {
            const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
            outlineColor = yiq >= 128 ? '#ff007f' : '#00ffcc'; // Neon Magenta on light bg, Neon Cyan on dark bg
          } else {
            // Stretch the color channels to 0-255 to create a 100% saturated, neon version of the inverted color
            invR = Math.round(((invR - min) / (max - min)) * 255);
            invG = Math.round(((invG - min) / (max - min)) * 255);
            invB = Math.round(((invB - min) / (max - min)) * 255);
            outlineColor = `rgb(${invR}, ${invG}, ${invB})`;
          }
        }
      }
      
      hoveredElement.style.setProperty('--ecc-dynamic-outline', outlineColor, 'important');
      hoveredElement.classList.add('ecc-hover-highlight');
      
      if (window.EccTooltip && isSelectionMode) {
        window.EccTooltip.update(
          hoveredElement.tagName.toLowerCase(),
          hoveredElement.className,
          currentLevel + 1,
          ancestorChain.length
        );
      }
    }
  }

  function handleMouseOver(e) {
    if (!isSelectionMode) return;
    if (e.target.closest('.ecc-overlay-container') || e.target.closest('.ecc-welcome-overlay') || e.target.closest('.ecc-tooltip-container') || e.target.closest('.ecc-toast')) return;
    
    e.stopPropagation();
    ancestorChain = buildAncestorChain(e.target);
    currentLevel = 0; 
    updateHighlight();
  }

  function handleMouseOut(e) {
    // Keep highlight during navigation
  }
  
  function handleMouseMove(e) {
    if (!isSelectionMode) return;
    if (window.EccTooltip) window.EccTooltip.move(e.clientX, e.clientY);
  }

  function handleWheel(e) {
    if (!isSelectionMode) return;
    if (e.target.closest('.ecc-overlay-container') || e.target.closest('.ecc-welcome-overlay')) return;
    
    // Allow normal page scrolling unless Shift is held
    if (!e.shiftKey) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    if (isWheeling) return;
    isWheeling = true;
    setTimeout(() => isWheeling = false, 50);
    
    // In Chrome, Shift+Wheel converts vertical scrolling (deltaY) into horizontal scrolling (deltaX)
    const delta = e.deltaY || e.deltaX;
    
    if (delta < 0) {
      if (currentLevel < ancestorChain.length - 1) {
        currentLevel++;
        updateHighlight();
      }
    } else {
      if (currentLevel > 0) {
        currentLevel--;
        updateHighlight();
      }
    }
  }

  function handleContextMenu(e) {
    if (!isSelectionMode) return;
    if (e.target.closest('.ecc-overlay-container') || e.target.closest('.ecc-welcome-overlay')) return;
    
    e.preventDefault();
    e.stopPropagation();
    window.EccCancelSelection();
  }

  function handleClick(e) {
    if (!isSelectionMode) return;
    if (e.target.closest('.ecc-overlay-container') || e.target.closest('.ecc-welcome-overlay')) return;

    e.preventDefault();
    e.stopPropagation();

    selectedElement = hoveredElement || e.target;
    
    isSelectionMode = false;
    document.body.style.cursor = '';
    document.removeEventListener('mouseover', handleMouseOver, true);
    document.removeEventListener('mouseout', handleMouseOut, true);
    document.removeEventListener('mousemove', handleMouseMove, true);
    document.removeEventListener('wheel', handleWheel, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    isReselecting = false;
    window.EccPreviousState = null;
    
    if (hoveredElement) hoveredElement.classList.remove('ecc-hover-highlight');
    if (window.EccTooltip) window.EccTooltip.hide();
    
    if (window.EccOverlay) {
      window.EccOverlay.show(selectedElement, e.clientX, e.clientY);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      if (isSelectionMode) {
        exitSelectionMode();
        
        if (isReselecting && window.EccPreviousState && window.EccOverlay) {
          isReselecting = false;
          // Restore previous popup exactly where it was
          window.EccOverlay.show(window.EccPreviousState.selectedElement, 
            parseInt(window.EccPreviousState.containerLeft) || window.innerWidth / 2, 
            parseInt(window.EccPreviousState.containerTop) || window.innerHeight / 2
          );
        } else {
          if (window.EccClipboard) window.EccClipboard.showToast('Selection cancelled');
        }
      }
    } else if (isSelectionMode) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentLevel < ancestorChain.length - 1) {
          currentLevel++;
          updateHighlight();
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentLevel > 0) {
          currentLevel--;
          updateHighlight();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const clickX = window.innerWidth / 2;
        const clickY = window.innerHeight / 2;
        selectedElement = hoveredElement;
        
        isSelectionMode = false;
        document.body.style.cursor = '';
        document.removeEventListener('mouseover', handleMouseOver, true);
        document.removeEventListener('mouseout', handleMouseOut, true);
        document.removeEventListener('mousemove', handleMouseMove, true);
        document.removeEventListener('wheel', handleWheel, true);
        document.removeEventListener('keydown', handleKeyDown, true);
        isReselecting = false;
        window.EccPreviousState = null;
        
        if (hoveredElement) hoveredElement.classList.remove('ecc-hover-highlight');
        if (window.EccTooltip) window.EccTooltip.hide();
        
        if (window.EccOverlay) {
          window.EccOverlay.show(selectedElement, clickX, clickY);
        }
      }
    }
  }
})();
