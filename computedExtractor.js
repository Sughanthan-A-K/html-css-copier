(function() {


  window.EccComputedExtractor = {
    extract(rootElement) {

      const results = [];
      
      const elementsToExtract = [
        rootElement,
        ...rootElement.querySelectorAll('h1, h2, h3, h4, h5, h6, button, img, input, label, a, svg, i, .btn, .card, .badge')
      ];

      const meaningfulProps = [
        'display', 'position', 'flex-direction', 'justify-content', 'align-items', 'gap',
        'width', 'height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
        'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'box-sizing',
        'background-color', 'background-image', 'color', 'font-family', 'font-size', 'font-weight', 
        'line-height', 'text-align', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
        'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
        'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
        'border-radius', 'box-shadow', 'opacity', 'z-index', 'cursor', 'transform', 'object-fit', 'aspect-ratio', 'flex', 'grid'
      ];

      const defaultValues = new Set(['auto', 'none', 'rgba(0, 0, 0, 0)', 'normal', '0px']);

      elementsToExtract.forEach(el => {
        const computed = window.getComputedStyle(el);
        const styles = {};
        
        meaningfulProps.forEach(prop => {
          const val = computed.getPropertyValue(prop);
          if (val && !defaultValues.has(val)) {
            styles[prop] = val;
          }
        });

        for (let i = 0; i < computed.length; i++) {
          const prop = computed[i];
          if (prop.startsWith('--')) {
            const val = computed.getPropertyValue(prop);
            if (val) styles[prop] = val;
          }
        }

        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';
        let className = '';
        if (typeof el.className === 'string' && el.className.trim()) {
           className = '.' + el.className.trim().split(/\s+/).join('.');
        }
        
        const selector = `${tag}${id}${className}`;
        
        if (Object.keys(styles).length > 0) {
          let cssBlock = `${selector} {\n`;
          for (const [key, value] of Object.entries(styles)) {
            cssBlock += `  ${key}: ${value};\n`;
          }
          cssBlock += `}`;
          results.push(cssBlock);
        }
      });

      return results.join('\n\n');
    }
  };
})();
