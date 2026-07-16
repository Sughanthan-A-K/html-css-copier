(function() {


  window.EccParentContext = {
    extract(element) {

      const parents = [];
      let current = element.parentElement;
      let depth = 0;
      
      while (current && depth < 5) {
        const computed = window.getComputedStyle(current);
        
        if (computed.display.includes('flex') || computed.display.includes('grid') || 
            computed.overflow !== 'visible' || computed.position === 'absolute' ||
            computed.width !== 'auto' || computed.maxWidth !== 'none') {
          
          const tag = current.tagName.toLowerCase();
          const id = current.id ? `#${current.id}` : '';
          const classes = typeof current.className === 'string' && current.className.trim() ? 
                          '.' + current.className.trim().split(/\s+/).join('.') : '';
          
          parents.push({
            selector: `${tag}${id}${classes}`,
            display: computed.display,
            flexDirection: computed.flexDirection,
            justifyContent: computed.justifyContent,
            alignItems: computed.alignItems,
            gap: computed.gap,
            gridTemplateColumns: computed.gridTemplateColumns,
            width: computed.width,
            maxWidth: computed.maxWidth,
            overflow: computed.overflow
          });
        }
        
        current = current.parentElement;
        depth++;
      }
      
      if (parents.length === 0) return "No significant layout constraints found on immediate parents.";
      
      let md = '';
      parents.forEach(p => {
        md += `\n### ${p.selector}\n`;
        md += `- **display**: ${p.display}\n`;
        if (p.display.includes('flex')) {
          md += `- **flex-direction**: ${p.flexDirection}\n`;
          md += `- **justify-content**: ${p.justifyContent}\n`;
          md += `- **align-items**: ${p.alignItems}\n`;
          md += `- **gap**: ${p.gap}\n`;
        }
        if (p.display.includes('grid')) {
          md += `- **grid-template-columns**: ${p.gridTemplateColumns}\n`;
          md += `- **gap**: ${p.gap}\n`;
        }
        if (p.width !== 'auto') md += `- **width**: ${p.width}\n`;
        if (p.maxWidth !== 'none') md += `- **max-width**: ${p.maxWidth}\n`;
        if (p.overflow !== 'visible') md += `- **overflow**: ${p.overflow}\n`;
      });
      
      return md.trim();
    }
  };
})();
