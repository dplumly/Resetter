// console.log('popup.js loaded');

////////////////////////////////////////////////////////////////////////////
// Helper: Safely send message to active tab
////////////////////////////////////////////////////////////////////////////
function sendMessageToActiveTab(message) {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
        if (tabs[0] && tabs[0].id) {
            chrome.tabs.sendMessage(tabs[0].id, message);
        }
    });
}

////////////////////////////////////////////////////////////////////////////
// Single Home URL Management (Redirect + Exclusion)
////////////////////////////////////////////////////////////////////////////

document.getElementById('saveButton').addEventListener('click', () => {
    let homeUrl = document.getElementById('homeUrlField').value.trim();
    
    if (homeUrl !== '') {
        chrome.storage.local.set({ 'homeUrl': homeUrl }, () => {
            document.getElementById('storedHomeUrl').textContent = homeUrl;
            document.getElementById('inputStatus').textContent = 'Home URL saved successfully.';
            sendMessageToActiveTab({ type: "checkHomeStatus" });
        });
    } else {
        document.getElementById('inputStatus').textContent = 'Please enter a home URL.';
    }
});

document.getElementById('removeButton').addEventListener('click', () => {
    chrome.storage.local.remove('homeUrl', () => {
        console.log('Home URL removed successfully');
        document.getElementById('inputStatus').textContent = 'Home URL removed';
        document.getElementById('storedHomeUrl').textContent = '';
        document.getElementById('homeUrlField').value = '';
        sendMessageToActiveTab({ type: "checkHomeStatus" });
    });
});

chrome.storage.local.get('homeUrl', (result) => {
    let homeUrl = result.homeUrl;
    if (homeUrl) {
        document.getElementById('storedHomeUrl').textContent = homeUrl;
        document.getElementById('homeUrlField').value = homeUrl;
    } else {
        document.getElementById('inputStatus').textContent = 'No home URL stored';
    }
});

////////////////////////////////////////////////////////////////////////////
// Modal Preview Toggle & Button Styling Settings
////////////////////////////////////////////////////////////////////////////

const previewModalCheckbox = document.getElementById('previewModal');

if (previewModalCheckbox) {
    previewModalCheckbox.addEventListener('change', (event) => {
        sendMessageToActiveTab({
            type: "toggleModalPreview",
            preview: event.target.checked
        });
    });

    // Automatically turn off preview when popup closes
    window.addEventListener('unload', () => {
        if (previewModalCheckbox.checked) {
            sendMessageToActiveTab({
                type: "toggleModalPreview",
                preview: false
            });
        }
    });
}

function getCurrentButtonStyling() {
    return {
        continueBgColor: document.getElementById('continueButtonBgColor').value,
        continueTextColor: document.getElementById('continueButtonTextColor').value,
        restartBgColor: document.getElementById('restartButtonBgColor').value,
        restartTextColor: document.getElementById('restartButtonTextColor').value
    };
}

// Live preview colors while adjusting color pickers
[
    'continueButtonBgColor',
    'continueButtonTextColor',
    'restartButtonBgColor',
    'restartButtonTextColor'
].forEach((id) => {
    const picker = document.getElementById(id);
    if (picker) {
        picker.addEventListener('input', () => {
            sendMessageToActiveTab({
                type: "updateButtonStyling",
                styling: getCurrentButtonStyling()
            });
        });
    }
});

// Save button colors to storage
document.getElementById('saveButtonStyling').addEventListener('click', () => {
    const buttonStyling = getCurrentButtonStyling();

    chrome.storage.local.set({ 'buttonStyling': buttonStyling }, () => {
        sendMessageToActiveTab({
            type: "updateButtonStyling",
            styling: buttonStyling
        });
    });
});

chrome.storage.local.get('buttonStyling', (result) => {
    const styling = result.buttonStyling;
    if (styling) {
        document.getElementById('continueButtonBgColor').value = styling.continueBgColor || '#007bff';
        document.getElementById('continueButtonTextColor').value = styling.continueTextColor || '#ffffff';
        document.getElementById('restartButtonBgColor').value = styling.restartBgColor || '#dc3545';
        document.getElementById('restartButtonTextColor').value = styling.restartTextColor || '#ffffff';
    }
});

////////////////////////////////////////////////////////////////////////////
// Timeout Duration Slider
////////////////////////////////////////////////////////////////////////////

document.addEventListener('DOMContentLoaded', () => {
    let timeoutDurationSlider = document.getElementById('timeoutDuration');
    let timeoutValueDisplay = document.getElementById('timeoutValue');

    if (timeoutDurationSlider && timeoutValueDisplay) {
        chrome.storage.local.get(['timeoutDuration'], (result) => {
            const savedDuration = result.timeoutDuration || 60;
            timeoutDurationSlider.value = savedDuration;
            timeoutValueDisplay.textContent = savedDuration;
        });

        timeoutDurationSlider.addEventListener('input', () => {
            const durationValue = parseInt(timeoutDurationSlider.value);
            timeoutValueDisplay.textContent = durationValue;
            chrome.storage.local.set({ timeoutDuration: durationValue });

            sendMessageToActiveTab({
                type: "updateTimeoutDuration",
                timeoutDuration: durationValue
            });
        });

        timeoutDurationSlider.addEventListener('change', () => {
            const durationValue = parseInt(timeoutDurationSlider.value);
            chrome.storage.local.set({ timeoutDuration: durationValue });
        });
    }
});

////////////////////////////////////////////////////////////////////////////
// Corner Radius Slider for Modal Buttons
////////////////////////////////////////////////////////////////////////////

document.addEventListener('DOMContentLoaded', () => {
    let cornerRadiusSlider = document.getElementById('cornerRadius');
    let radiusDisplay = document.getElementById('radiusDisplay');

    if (cornerRadiusSlider && radiusDisplay) {
        chrome.storage.local.get(['cornerRadius'], (result) => {
            const savedRadius = result.cornerRadius || 0;
            cornerRadiusSlider.value = savedRadius;
            radiusDisplay.textContent = `${savedRadius}px`;
        });

        cornerRadiusSlider.addEventListener('input', () => {
            const radiusValue = parseInt(cornerRadiusSlider.value);
            radiusDisplay.textContent = `${radiusValue}px`;
            chrome.storage.local.set({ cornerRadius: radiusValue });

            sendMessageToActiveTab({
                type: "updateCornerRadius",
                cornerRadius: radiusValue
            });
        });

        cornerRadiusSlider.addEventListener('change', () => {
            const radiusValue = parseInt(cornerRadiusSlider.value);
            chrome.storage.local.set({ cornerRadius: radiusValue });
        });
    }
});

////////////////////////////////////////////////////////////////////////////
// Hidden reload button visibility checkbox
////////////////////////////////////////////////////////////////////////////

const showResetCheckbox = document.getElementById('showResetButton');

if (showResetCheckbox) {
    chrome.storage.local.get('showResetButton', (result) => {
        showResetCheckbox.checked = result.showResetButton === true;
    });

    showResetCheckbox.addEventListener('change', (event) => {
        const isVisible = event.target.checked;
        chrome.storage.local.set({ 'showResetButton': isVisible }, () => {
            sendMessageToActiveTab({
                type: "toggleResetButton",
                visible: isVisible
            });
        });
    });
}

////////////////////////////////////////////////////////////////////////////
// Timeout toggle checkbox
////////////////////////////////////////////////////////////////////////////

const disableTimeoutCheckbox = document.getElementById('disableTImeout');

if (disableTimeoutCheckbox) {
    chrome.storage.local.get('disableTimeout', (result) => {
        disableTimeoutCheckbox.checked = result.disableTimeout === true;
    });

    disableTimeoutCheckbox.addEventListener('change', (event) => {
        const disabled = event.target.checked;
        chrome.storage.local.set({ 'disableTimeout': disabled }, () => {
            sendMessageToActiveTab({
                type: "toggleTimeout",
                disabled: disabled
            });
        });
    });
}

////////////////////////////////////////////////////////////////////////////
// Right-Click & Shortcut Lock checkbox
////////////////////////////////////////////////////////////////////////////

const lockRightClickCheckbox = document.getElementById('lockRightClick');

if (lockRightClickCheckbox) {
    chrome.storage.local.get('lockRightClick', (result) => {
        lockRightClickCheckbox.checked = result.lockRightClick === true;
    });

    lockRightClickCheckbox.addEventListener('change', (event) => {
        const isLocked = event.target.checked;
        chrome.storage.local.set({ 'lockRightClick': isLocked }, () => {
            sendMessageToActiveTab({
                type: "toggleRightClickLock",
                locked: isLocked
            });
        });
    });
}