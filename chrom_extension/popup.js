// popup.js
document.addEventListener('DOMContentLoaded', () => {
    const imageUpload = document.getElementById('imageUpload');
    const imagePreview = document.getElementById('imagePreview');
    const applyButton = document.getElementById('applyButton');
    const resetButton = document.getElementById('resetButton');
    const messageBox = document.getElementById('messageBox');
    const messageText = document.getElementById('messageText');

    let uploadedImageData = null; // Store the base64 image data

    // Function to show a message in the popup
    function showMessage(message, type = 'info') {
        messageText.textContent = message;
        messageBox.className = 'message-box show';
        if (type === 'error') {
            messageBox.style.backgroundColor = '#f8d7da';
            messageBox.style.color = '#721c24';
            messageBox.style.borderColor = '#f5c6cb';
        } else {
            messageBox.style.backgroundColor = '#fff3cd';
            messageBox.style.color = '#856404';
            messageBox.style.borderColor = '#ffeeba';
        }
        setTimeout(() => {
            messageBox.classList.remove('show');
        }, 3000); // Hide after 3 seconds
    }

    // Load saved image from storage when popup opens
    chrome.storage.local.get(['myTryOnImage'], (result) => {
        if (result.myTryOnImage) {
            uploadedImageData = result.myTryOnImage;
            imagePreview.src = uploadedImageData;
            showMessage('Your picture is loaded and ready!', 'info');
        } else {
            showMessage('Upload your picture to get started.', 'info');
        }
    });

    // Handle image file selection
    imageUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                uploadedImageData = e.target.result;
                imagePreview.src = uploadedImageData;
                // Save image to local storage
                chrome.storage.local.set({ myTryOnImage: uploadedImageData }, () => {
                    showMessage('Picture uploaded and saved!', 'info');
                });
            };
            reader.readAsDataURL(file);
        }
    });

    // Handle "Apply My Pic" button click
    applyButton.addEventListener('click', () => {
        if (!uploadedImageData) {
            showMessage('Please upload a picture first!', 'error');
            return;
        }

        // Get the active tab and send a message to its content script
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length > 0) {
                const activeTabId = tabs[0].id;
                chrome.tabs.sendMessage(activeTabId, { action: 'applyImage', imageData: uploadedImageData }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.error("Error sending message:", chrome.runtime.lastError.message);
                        showMessage("Could not apply. Not on Myntra/Ajio or error in script.", 'error');
                    } else if (response && response.status === 'success') {
                        showMessage('Picture applied to page!', 'info');
                    } else if (response && response.status === 'no_images_found') {
                        showMessage('No suitable model images found to replace on this page.', 'error');
                    } else {
                        showMessage('Failed to apply picture. Try refreshing the page.', 'error');
                    }
                });
            }
        });
    });

    // Handle "Reset Page" button click
    resetButton.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length > 0) {
                const activeTabId = tabs[0].id;
                chrome.tabs.sendMessage(activeTabId, { action: 'resetImage' }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.error("Error sending message:", chrome.runtime.lastError.message);
                        showMessage("Could not reset. Not on Myntra/Ajio or error in script.", 'error');
                    } else if (response && response.status === 'success') {
                        showMessage('Page reset to original images!', 'info');
                    } else if (response && response.status === 'no_changes') {
                         showMessage('No changes to reset.', 'info');
                    } else {
                        showMessage('Failed to reset page. Try refreshing.', 'error');
                    }
                });
            }
        });
    });
});