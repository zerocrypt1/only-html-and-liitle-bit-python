// content.js
// This script runs on Ajio and Myntra pages.

// Object to store original image sources before replacement
let originalImages = new Map(); // Map<HTMLElement, originalSrc>

// Function to find and replace images
function replaceImages(imageData) {
    // Define a list of common selectors for product images on e-commerce sites.
    // This has been updated to be more comprehensive and generic.
    const imageSelectors = [
        'img.base-image', // Myntra product image
        'img.img-responsive', // Common Myntra image
        'img[src*="assets.ajio.com/medias/sys_master/images"]', // Ajio product images
        'img.ril-image-size', // Ajio product image on listing pages
        'img.ril-image-grid__img', // Ajio grid images
        'img[alt*="Product image"]', // Generic alt for product images, more flexible
        'img[alt*="Model"]', // Target images explicitly tagged as models
        'img[class*="image"]', // More general class names containing "image"
        'img[data-srcset]', // Images using data-srcset for responsive loading
        'img[data-src]', // Images using data-src for lazy loading
        'img.image-grid-image', // Myntra grid images
        'img.img-fluid', // Some general product images
        'div[class*="image-holder"] img', // Common pattern for image containers
        'figure img', // Common pattern for product galleries
        'picture img', // Common pattern for modern responsive images
        'img[role="presentation"]', // Sometimes used for presentation images
        // Add more general selectors that might capture main product images
        'img.product-image',
        'img.main-image',
        'img.pdp-image', // Product Detail Page image
        'img[itemprop="image"]', // Schema.org markup for product images
        'img[loading="lazy"]', // Common for lazy loaded images
        'img.jsx-image' // Some modern JS frameworks use this pattern
    ];

    let imagesReplacedCount = 0;
    const allImages = document.querySelectorAll(imageSelectors.join(', '));

    allImages.forEach(img => {
        // Ensure we only replace relevant images that are visible and sufficiently large
        // and haven't been replaced already in the current session
        const imgRect = img.getBoundingClientRect();
        if (img.src && img.src !== imageData && imgRect.width > 50 && imgRect.height > 50 && !originalImages.has(img)) {
            // Also check for background images in certain common elements
            if (img.parentElement && img.parentElement.style.backgroundImage) {
                const parentElement = img.parentElement;
                if (!originalImages.has(parentElement)) {
                    originalImages.set(parentElement, parentElement.style.backgroundImage);
                    parentElement.style.backgroundImage = `url(${imageData})`;
                    imagesReplacedCount++;
                }
            }

            originalImages.set(img, img.src); // Store original src
            img.src = imageData;
            img.srcset = ''; // Clear srcset to ensure the new src is used
            // If the image uses data-srcset or data-src for lazy loading, clear those too
            if (img.dataset.srcset) img.dataset.srcset = '';
            if (img.dataset.src) img.dataset.src = '';

            imagesReplacedCount++;
        }
    });

    // Also check for background images on elements that might contain product visuals
    const backgroundSelectors = [
        'div[style*="background-image"]',
        'div.product-image-container',
        'div.img-container'
    ];

    document.querySelectorAll(backgroundSelectors.join(', ')).forEach(el => {
        if (el.style.backgroundImage && el.style.backgroundImage.includes('url(') && !originalImages.has(el)) {
            originalImages.set(el, el.style.backgroundImage);
            el.style.backgroundImage = `url(${imageData})`;
            imagesReplacedCount++;
        }
    });

    return imagesReplacedCount;
}

// Function to reset images to their original state
function resetImages() {
    let imagesResetCount = 0;
    originalImages.forEach((originalSrc, element) => {
        if (element.tagName === 'IMG') {
            if (element.src !== originalSrc) {
                element.src = originalSrc;
                imagesResetCount++;
            }
        } else if (element.tagName === 'DIV' || element.tagName === 'FIGURE') {
            if (element.style.backgroundImage !== originalSrc) {
                element.style.backgroundImage = originalSrc;
                imagesResetCount++;
            }
        }
    });
    originalImages.clear(); // Clear the map after resetting
    return imagesResetCount;
}

// Listen for messages from the popup script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'applyImage' && request.imageData) {
        const count = replaceImages(request.imageData);
        if (count > 0) {
            sendResponse({ status: 'success', replacedCount: count });
        } else {
            sendResponse({ status: 'no_images_found' });
        }
    } else if (request.action === 'resetImage') {
        if (originalImages.size > 0) {
            const count = resetImages();
            sendResponse({ status: 'success', resetCount: count });
        } else {
            sendResponse({ status: 'no_changes' });
        }
    }
    return true; // Indicates that sendResponse will be called asynchronously
});

// Optional: You could also observe DOM changes if images load dynamically,
// but for a first version, direct querySelectorAll is simpler.
// new MutationObserver(mutations => { /* ... */ }).observe(document.body, { childList: true, subtree: true });