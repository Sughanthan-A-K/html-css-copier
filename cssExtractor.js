(function() {
  window.EccCssExtractor = {
    extract(element) {
      const rulesMap = new Map();
      const elementsToCheck = [element, ...element.querySelectorAll('*')];
      
      let currentParent = element.parentElement;
      while (currentParent) {
        const computed = window.getComputedStyle(currentParent);
        let isLayoutContainer = false;
        
        if (typeof currentParent.className === 'string') {
          const classes = currentParent.className.split(/\s+/);
          if (classes.some(c => c === 'container' || c === 'row' || c.startsWith('col-') || c.includes('flex') || c.includes('grid'))) {
            isLayoutContainer = true;
          }
        }
        
        if (computed.display && (computed.display.includes('flex') || computed.display.includes('grid'))) {
          isLayoutContainer = true;
        }

        if (isLayoutContainer) {
          elementsToCheck.push(currentParent);
        }
        currentParent = currentParent.parentElement;
      }

      try {
        for (let sheet of document.styleSheets) {
          let rules;
          try {
            rules = sheet.cssRules || sheet.rules;
          } catch (e) {
            continue;
          }
          
          if (!rules) continue;

          for (let rule of rules) {
            this.processRule(rule, elementsToCheck, rulesMap, '', (matched) => {});
          }
        }
      } catch (err) {
        if (window.EccClipboard) window.EccClipboard.showToast("Couldn't extract CSS from this element.", 'error');
        return '';
      }

      const tag = element.tagName.toLowerCase();
      const id = element.id ? `#${element.id}` : '';
      const classes = typeof element.className === 'string' && element.className.trim() ? 
                      '.' + element.className.trim().split(/\s+/).join('.') : '';
      const header = `/* Selected Element */\n${tag}${id}${classes}\n\n/* CSS */\n`;
      
      return header + Array.from(rulesMap.values()).join('\n\n');
    },

    processRule(rule, elementsToCheck, rulesMap, mediaQueryPrefix = '', onMatch) {
      if (rule instanceof CSSStyleRule) {
        const selectorText = rule.selectorText;
        if (!selectorText) return;

        const selectors = selectorText.split(',').map(s => s.trim());
        const matchingSelectors = [];
        const ignoredGlobals = new Set(['*', 'html', 'body', 'img', 'p', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

        for (let sel of selectors) {
          const cleanSel = sel.replace(/::?(before|after|hover|focus|active|visited|focus-within|focus-visible|disabled|enabled|checked|first-child|last-child|nth-child\([^)]+\))[^\s]*/g, '');
          
          try {
            if (!cleanSel) continue;
            if (ignoredGlobals.has(cleanSel.toLowerCase())) continue;
            
            let matches = false;
            for (let el of elementsToCheck) {
              if (el.matches(cleanSel)) {
                matches = true;
                break;
              }
            }
            if (matches) matchingSelectors.push(sel);
          } catch (e) {
            // silent skip for invalid pseudo-selectors
          }
        }

        if (matchingSelectors.length > 0) {
          let finalSelector = matchingSelectors.join(', ');
          finalSelector = finalSelector.replace(/\[_ngcontent-[^\]]+\]/g, '').replace(/\[_nghost-[^\]]+\]/g, '');
          const cssText = rule.style.cssText;
          if (!cssText) return;

          const ruleText = `${finalSelector} { ${cssText} }`;
          const key = mediaQueryPrefix ? `${mediaQueryPrefix} { ${finalSelector} }` : finalSelector;
          
          if (!rulesMap.has(key)) {
             onMatch(true);
             if (mediaQueryPrefix) rulesMap.set(key, `${mediaQueryPrefix} {\n  ${ruleText}\n}`);
             else rulesMap.set(key, ruleText);
          } else {
             if (mediaQueryPrefix) rulesMap.set(key, `${mediaQueryPrefix} {\n  ${ruleText}\n}`);
             else rulesMap.set(key, ruleText);
          }
        }
      } else if (rule instanceof CSSMediaRule) {
        const conditionText = rule.conditionText || (rule.media && rule.media.mediaText);
        if (conditionText.includes('print')) return; 
        
        const newPrefix = mediaQueryPrefix ? `${mediaQueryPrefix} and ${conditionText}` : `@media ${conditionText}`;
        for (let childRule of rule.cssRules) {
          this.processRule(childRule, elementsToCheck, rulesMap, newPrefix, onMatch);
        }
      } else if (rule instanceof CSSSupportsRule) {
         const conditionText = rule.conditionText;
         const newPrefix = mediaQueryPrefix ? `${mediaQueryPrefix} and ${conditionText}` : `@supports ${conditionText}`;
         for (let childRule of rule.cssRules) {
          this.processRule(childRule, elementsToCheck, rulesMap, newPrefix, onMatch);
        }
      }
    }
  };
})();
