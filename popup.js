document.addEventListener('DOMContentLoaded', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      document.getElementById('loadingUI').style.display = 'none';
      document.getElementById('errorUI').style.display = 'flex';
      return;
    }
    
    const isRestricted = tab.url && (
                         tab.url.startsWith("chrome://") || 
                         tab.url.startsWith("edge://") || 
                         tab.url.startsWith("about:") || 
                         tab.url.startsWith("https://chrome.google.com/webstore"));
                         
    if (isRestricted) {
      document.getElementById('loadingUI').style.display = 'none';
      document.getElementById('errorUI').style.display = 'flex';
      return;
    }

    const injectAndClose = async () => {
      try {
        await chrome.tabs.sendMessage(tab.id, { action: "toggleSelectionMode" });
      } catch (err) {
        try {
          await chrome.scripting.insertCSS({
            target: { tabId: tab.id },
            files: ["styles.css"]
          });

          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: [
              "clipboard.js",
              "cssExtractor.js",
              "welcome.js",
              "tooltip.js",
              "overlay.js",
              "content.js"
            ]
          });

          await chrome.tabs.sendMessage(tab.id, { action: "toggleSelectionMode" });
        } catch (injectErr) {
          document.getElementById('loadingUI').style.display = 'none';
          document.getElementById('errorUI').style.display = 'flex';
          return;
        }
      }
      window.close();
    };

    const checkReadyState = async () => {
      try {
        const [{ result: readyState }] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => document.readyState
        });
        
        if (readyState === 'loading') {
          // Page is still loading, wait 500ms and check again
          setTimeout(checkReadyState, 500);
          return;
        }
        
        // Page is ready, inject scripts
        await injectAndClose();
      } catch (err) {
        document.getElementById('loadingUI').style.display = 'none';
        document.getElementById('errorUI').style.display = 'flex';
      }
    };

    // Start checking
    checkReadyState();

  } catch (err) {
    document.getElementById('loadingUI').style.display = 'none';
    document.getElementById('errorUI').style.display = 'flex';
  }
});
