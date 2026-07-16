(function() {


  window.EccHtmlExtractor = {
    extract(element) {

      
      const clone = element.cloneNode(true);
      
      const elements = [clone, ...clone.querySelectorAll('*')];
      
      elements.forEach(el => {
        // Remove angular _ngcontent-* and _nghost-* attributes
        const attrsToRemove = [];
        Array.from(el.attributes).forEach(attr => {
          if (attr.name.startsWith('_ngcontent-') || attr.name.startsWith('_nghost-')) {
            attrsToRemove.push(attr.name);
          }
          if (attr.value === '') {
            const booleanAttrs = ['disabled', 'readonly', 'checked', 'selected', 'hidden', 'required', 'multiple', 'autofocus'];
            if (!booleanAttrs.includes(attr.name.toLowerCase())) {
              attrsToRemove.push(attr.name);
            }
          }
        });
        
        attrsToRemove.forEach(attrName => el.removeAttribute(attrName));
      });

      // Remove comment nodes
      const treeWalker = document.createTreeWalker(clone, NodeFilter.SHOW_COMMENT, null, false);
      const commentsToRemove = [];
      while (treeWalker.nextNode()) {
        commentsToRemove.push(treeWalker.currentNode);
      }
      commentsToRemove.forEach(node => {
        if (node.parentNode) node.parentNode.removeChild(node);
      });

      return this.prettyFormat(clone, 0).trim();
    },
    
    prettyFormat(node, level = 0) {
      const indent = '  '.repeat(level);
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.trim();
        // Remove duplicate whitespace inside text
        const cleanedText = text.replace(/\s{2,}/g, ' ');
        return cleanedText ? `${indent}${cleanedText}\n` : '';
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        let html = `${indent}<${node.tagName.toLowerCase()}`;
        for (const attr of node.attributes) {
          html += ` ${attr.name}="${attr.value}"`;
        }
        
        const children = Array.from(node.childNodes);
        if (children.length === 0) {
          // Self closing or empty tags
          const voidElements = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'];
          if (voidElements.includes(node.tagName.toLowerCase())) {
             return `${html}>\n`;
          }
          return `${html}></${node.tagName.toLowerCase()}>\n`;
        }
        
        html += '>\n';
        for (const child of children) {
          html += this.prettyFormat(child, level + 1);
        }
        html += `${indent}</${node.tagName.toLowerCase()}>\n`;
        return html;
      }
      return '';
    }
  };
})();
