(function() {


  window.EccAiContextGenerator = {
    async generate(element) {

      
      const page = {
        url: window.location.href,
        title: document.title,
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: window.devicePixelRatio,
        zoom: Math.round((window.outerWidth / window.innerWidth) * 100) / 100
      };
      
      const tag = element.tagName.toLowerCase();
      const id = element.id;
      const classes = typeof element.className === 'string' ? element.className : '';
      const selector = `${tag}${id ? `#${id}` : ''}${classes ? '.' + classes.trim().split(/\s+/).join('.') : ''}`;
      
      let hierarchy = [];
      let curr = element;
      while (curr) {
        hierarchy.push(curr.tagName.toLowerCase());
        curr = curr.parentElement;
      }
      const hierarchyStr = hierarchy.reverse().join(' > ');
      
      const info = { tag, id, classes, selector, hierarchy: hierarchyStr };
      
      const html = window.EccHtmlExtractor.extract(element);
      const extractedCssStr = window.EccCssExtractor.extract(element);
      
      const mediaQueries = [...extractedCssStr.matchAll(/@media[^{]+\{/g)].map(m => m[0].replace(' {', ''));
      const responsiveRules = mediaQueries.length > 0 ? 
        mediaQueries.map(mq => `- Found: \`${mq}\``).join('\n') : "No specific media queries found for this component.";
        
      const computedStyles = window.EccComputedExtractor.extract(element);
      
      const rect = element.getBoundingClientRect();
      const dimensions = {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        top: Math.round(rect.top),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom)
      };
      
      const parentContext = window.EccParentContext.extract(element);
      const assets = window.EccAssetExtractor.extract(element);
      
      let aiNotes = [];
      if (classes.includes('col-') || classes.includes('row')) aiNotes.push('- Appears to use a grid system (e.g. Bootstrap).');
      if (window.getComputedStyle(element).display === 'flex') aiNotes.push('- Component acts as a Flexbox container.');
      if (window.getComputedStyle(element).display === 'grid') aiNotes.push('- Component acts as a CSS Grid container.');
      if (html.includes('img') || html.includes('svg') || assets.includes('Background Image')) aiNotes.push('- Component contains graphical assets.');
      if (mediaQueries.length > 0) aiNotes.push('- Component has responsive behaviors defined in CSS.');
      if (aiNotes.length === 0) aiNotes.push('- Standard block/inline component.');
      
      const context = {
        page, info, html, cssRules: extractedCssStr, computedStyles, dimensions, parentContext, assets, responsiveRules, aiNotes: aiNotes.join('\n')
      };
      
      const markdown = window.EccMarkdownGenerator.generate(context);
      
      window.EccClipboard.copy(markdown, 'AI Context Copied! Downloading screenshot...');
      
      await window.EccScreenshot.captureAndDownload(element);
    }
  };
})();
