(function() {


  window.EccAssetExtractor = {
    extract(element) {

      const assets = [];
      
      const elements = [element, ...element.querySelectorAll('*')];
      
      elements.forEach(el => {
        if (el.tagName.toLowerCase() === 'img') {
          const computed = window.getComputedStyle(el);
          assets.push({
            type: 'Image',
            src: el.src,
            renderedWidth: computed.width,
            renderedHeight: computed.height,
            objectFit: computed.objectFit,
            aspectRatio: computed.aspectRatio
          });
        }
        
        if (el.tagName.toLowerCase() === 'svg') {
          assets.push({
            type: 'SVG',
            format: 'Inline HTML SVG',
            classes: typeof el.className === 'string' ? el.className : (el.className.baseVal || '')
          });
        }
        
        const computed = window.getComputedStyle(el);
        if (computed.backgroundImage && computed.backgroundImage !== 'none') {
          assets.push({
            type: 'Background Image',
            src: computed.backgroundImage,
            renderedWidth: computed.width,
            renderedHeight: computed.height,
            backgroundSize: computed.backgroundSize
          });
        }
      });
      
      if (assets.length === 0) return "No assets found.";
      
      let md = '';
      assets.forEach(a => {
        md += `- **${a.type}**: `;
        if (a.src) md += `\`${a.src}\` `;
        if (a.format) md += `(${a.format}) `;
        if (a.classes) md += `Classes: \`${a.classes}\` `;
        md += `\n  - Rendered Size: ${a.renderedWidth} x ${a.renderedHeight}`;
        if (a.objectFit) md += `\n  - object-fit: ${a.objectFit}`;
        if (a.aspectRatio && a.aspectRatio !== 'auto') md += `\n  - aspect-ratio: ${a.aspectRatio}`;
        if (a.backgroundSize) md += `\n  - background-size: ${a.backgroundSize}`;
        md += '\n';
      });
      
      return md.trim();
    }
  };
})();
