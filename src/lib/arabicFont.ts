// Base64 encoded Amiri-Regular font (subset or small version if possible)
// Since I cannot provide a massive base64 here, I will use a trick:
// I will fetch it from a CDN at runtime and cache it.

export const getArabicFont = async () => {
  const urls = [
    // Cairo from Google Fonts (Gstatic) - Most reliable
    'https://fonts.gstatic.com/s/cairo/v28/SLXQ1nnS0S_A2A2c_mQ.ttf',
    // Cairo from GitHub (Raw)
    'https://github.com/googlefonts/cairo/blob/main/fonts/ttf/Cairo-Regular.ttf?raw=true',
    // Noto Sans Arabic from jsDelivr
    'https://cdn.jsdelivr.net/gh/googlefonts/noto-fonts@master/hinted/ttf/NotoSansArabic/NotoSansArabic-Regular.ttf',
    // Amiri from jsDelivr
    'https://cdn.jsdelivr.net/gh/alif-type/amiri@0.708/fonts/Amiri-Regular.ttf',
    // Amiri from Google Fonts
    'https://fonts.gstatic.com/s/amiri/v26/J7afFidS86nQ83LfeOH6yK0.ttf',
    // Cairo from another GitHub repo
    'https://raw.githubusercontent.com/googlefonts/cairo/main/fonts/ttf/Cairo-Regular.ttf'
  ];

  const fetchWithTimeout = async (url: string, timeout = 8000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { 
        signal: controller.signal
      });
      clearTimeout(id);
      return response;
    } catch (e) {
      clearTimeout(id);
      throw e;
    }
  };

  for (const url of urls) {
    try {
      console.log(`Attempting to fetch font from: ${url}`);
      const response = await fetchWithTimeout(url);
      if (!response.ok) {
        console.warn(`Font fetch failed for ${url}: ${response.status}`);
        continue;
      }
      const blob = await response.blob();
      if (blob.size < 1000) { // Too small to be a font
        console.warn(`Blob too small from ${url}: ${blob.size} bytes`);
        continue;
      }
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error(`FileReader error for ${url}`));
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.warn(`Failed to fetch font from ${url}`, e);
    }
  }
  
  return null; // Return null instead of throwing to allow fallback
};
