(function() {


  window.EccScreenshot = {
    async captureAndDownload(element) {

      const rect = element.getBoundingClientRect();
      
      const dpr = window.devicePixelRatio || 1;
      
      try {
        const response = await chrome.runtime.sendMessage({ action: "captureVisibleTab" });
        if (response.error) throw new Error(response.error);
        
        const dataUrl = response.dataUrl;
        
        // Crop the image using a canvas
        const croppedDataUrl = await this.cropImage(dataUrl, rect, dpr);
        
        // Trigger download
        const downloadResponse = await chrome.runtime.sendMessage({ 
          action: "downloadScreenshot", 
          dataUrl: croppedDataUrl 
        });
        
        if (downloadResponse.error) throw new Error(downloadResponse.error);

        return true;
      } catch (err) {
        console.error("[ECC v1.0] Error capturing screenshot:", err);
        return false;
      }
    },
    
    cropImage(dataUrl, rect, dpr) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          
          const cropWidth = rect.width * dpr;
          const cropHeight = rect.height * dpr;
          
          canvas.width = cropWidth;
          canvas.height = cropHeight;
          
          const ctx = canvas.getContext("2d");
          
          ctx.drawImage(
            img, 
            rect.left * dpr, 
            rect.top * dpr, 
            cropWidth, 
            cropHeight, 
            0, 
            0, 
            cropWidth, 
            cropHeight
          );
          
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = reject;
        img.src = dataUrl;
      });
    }
  };
})();
