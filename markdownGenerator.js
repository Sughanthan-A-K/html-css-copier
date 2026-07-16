(function() {


  window.EccMarkdownGenerator = {
    generate(context) {

      return `
# AI UI Context

## Page
- **URL**: ${context.page.url}
- **Title**: ${context.page.title}
- **Browser Width**: ${context.page.width}px
- **Browser Height**: ${context.page.height}px
- **Device Pixel Ratio**: ${context.page.dpr}
- **Zoom Level**: ${context.page.zoom}

## AI Notes
${context.aiNotes}

## Component Information
- **Tag**: \`${context.info.tag}\`
- **ID**: ${context.info.id ? `\`#${context.info.id}\`` : 'None'}
- **Classes**: ${context.info.classes ? `\`${context.info.classes}\`` : 'None'}
- **CSS Selector**: \`${context.info.selector}\`
- **DOM Hierarchy**: \`${context.info.hierarchy}\`

## Clean HTML
\`\`\`html
${context.html}
\`\`\`

## Related CSS Rules
\`\`\`css
${context.cssRules}
\`\`\`

## Computed Styles
\`\`\`css
${context.computedStyles}
\`\`\`

## Component Dimensions
- **Width**: ${context.dimensions.width}px
- **Height**: ${context.dimensions.height}px
- **X**: ${context.dimensions.x}
- **Y**: ${context.dimensions.y}
- **Top**: ${context.dimensions.top}
- **Left**: ${context.dimensions.left}
- **Right**: ${context.dimensions.right}
- **Bottom**: ${context.dimensions.bottom}

## Parent Layout Context
${context.parentContext}

## Assets
${context.assets}

## Responsive Rules
${context.responsiveRules}
      `.trim();
    }
  };
})();
