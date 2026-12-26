// console.log("Content script loaded");

////////////////////////////////////////////////////////////////////////////
// Hidden reload button
////////////////////////////////////////////////////////////////////////////
const hiddenResetButton = document.createElement("div");
hiddenResetButton.setAttribute("id", "reload93451");
hiddenResetButton.textContent = "Triple tap"; 
document.body.append(hiddenResetButton);

////////////////////////////////////////////////////////////////////////////
// Global state flags
////////////////////////////////////////////////////////////////////////////
let rightClickLocked = false;
let isPreviewingModal = false;
let timeoutID;
let timeLeft = 10;
let timeOutTotalTime = 60000;
let intervalId = null;
let timeoutDisabled = false;

////////////////////////////////////////////////////////////////////////////
// Listen for changes from popup
////////////////////////////////////////////////////////////////////////////
chrome.runtime.onMessage.addListener(function(request) {
    if (request.type === "toggleResetButton") {
        const makeVisible = document.getElementById('reload93451');
        if (makeVisible) {
            makeVisible.classList.toggle('isVisible', request.visible);
        }
    }
    if (request.type === "toggleTimeout") {
        handleTimeoutToggle(request.disabled);
    }
    if (request.type === "toggleRightClickLock") {
        rightClickLocked = request.locked;
    }
    if (request.type === "toggleModalPreview") {
        handleModalPreview(request.preview);
    }
    if (request.type === "updateButtonStyling") {
        updateButtonStyling(request.styling);
    }
    if (request.type === "updateCornerRadius") {
        updateButtonCornerRadius(request.cornerRadius);
    }
    if (request.type === "updateTimeoutDuration") {
        updateTimeoutDuration(request.timeoutDuration);
    }
    if (request.type === "checkHomeStatus") {
        checkAndUpdateTimeoutStatus();
    }
});

document.getElementById('reload93451').addEventListener('click', (event) => {
    if (event.detail === 3) {
        console.log('Triple click detected!');
        reloadPageOrRedirect();
    }
});

////////////////////////////////////////////////////////////////////////////
// URL Change Monitoring
////////////////////////////////////////////////////////////////////////////
let currentUrl = window.location.href;

function startURLMonitoring() {
    setInterval(() => {
        const newUrl = window.location.href;
        if (currentUrl !== newUrl) {
            currentUrl = newUrl;
            setTimeout(() => checkAndUpdateTimeoutStatus(), 500);
        }
    }, 250);
}

startURLMonitoring();

////////////////////////////////////////////////////////////////////////////
// Home URL Check (single URL for both redirect and exclusion)
////////////////////////////////////////////////////////////////////////////
function isCurrentPageHome(homeUrl) {
    if (!homeUrl) return false;
    
    const currentUrl = window.location.href;
    const trimmedHome = homeUrl.trim();
    
    return currentUrl === trimmedHome;
}

function checkAndUpdateTimeoutStatus() {
    chrome.storage.local.get(['homeUrl', 'disableTimeout'], (result) => {
        const homeUrl = result.homeUrl;
        const globalDisable = result.disableTimeout === true;

        if (globalDisable) {
            handleTimeoutToggle(true);
            return;
        }

        if (homeUrl && isCurrentPageHome(homeUrl)) {
            handleTimeoutToggle(true);
        } else {
            handleTimeoutToggle(false);
        }
    });
}

////////////////////////////////////////////////////////////////////////////
// Reload or redirect to home URL
////////////////////////////////////////////////////////////////////////////
function reloadPageOrRedirect() {
    chrome.storage.local.get(["homeUrl"], (result) => {
        let homeUrl = result.homeUrl;
        
        if (homeUrl && homeUrl.trim() !== '') {
            let finalUrl = homeUrl.trim();
            
            if (!finalUrl.match(/^https?:\/\//i)) {
                finalUrl = 'https://' + finalUrl;
            }
            
            window.location.href = finalUrl;
        } else {
            window.location.reload(true);
        }
    });
}

////////////////////////////////////////////////////////////////////////////
// Timeout modal elements
////////////////////////////////////////////////////////////////////////////
const modalBackground = document.createElement("div");
modalBackground.id = "modalBackground993451";

const timeoutModal = document.createElement("div");
timeoutModal.id = "timerWrapper93451";

const copy = document.createElement("h3");
copy.id = "headerCopy93451";
copy.textContent = "Are you still there?";

const timer993451 = document.createElement("span");
timer993451.id = "timer993451";

const continueButton = document.createElement("button");
continueButton.id = "continue993451";
continueButton.textContent = 'Continue';

const restartButton = document.createElement("button");
restartButton.id = "restart993451";
restartButton.textContent = 'Restart';

const imgEyes = document.createElement('img');
imgEyes.id = "eyesImage93451";
imgEyes.src = chrome.runtime.getURL('img/eyes.gif');

timeoutModal.appendChild(imgEyes);
timeoutModal.appendChild(copy);
timeoutModal.appendChild(continueButton);
timeoutModal.appendChild(restartButton);
timeoutModal.appendChild(timer993451);
document.body.appendChild(timeoutModal);
document.body.appendChild(modalBackground);

function showModalElements() {
    timeoutModal.style.display = 'block';
    modalBackground.style.display = 'block';
    timer993451.style.display = 'inline-block';
    continueButton.style.display = 'inline-block';
    restartButton.style.display = 'inline-block';
}

function hideModalElements() {
    timeoutModal.style.display = 'none';
    modalBackground.style.display = 'none';
    timer993451.style.display = 'none';
    continueButton.style.display = 'none';
    restartButton.style.display = 'none';
}

restartButton.addEventListener('click', (event) => {
    event.stopPropagation();
    if (isPreviewingModal) {
        handleModalPreview(false);
        return;
    }
    reloadPageOrRedirect();
});

continueButton.addEventListener('click', (event) => {
    event.stopPropagation();
    if (isPreviewingModal) {
        handleModalPreview(false);
        return;
    }
    
    hideModalElements();
    clearInterval(intervalId);
    clearTimeout(timeoutID);
    
    if (!timeoutDisabled) {
        startTimer();
    }
});

////////////////////////////////////////////////////////////////////////////
// Modal Preview Toggle
////////////////////////////////////////////////////////////////////////////
function handleModalPreview(preview) {
    isPreviewingModal = preview;

    if (preview) {
        clearInterval(intervalId);
        clearTimeout(timeoutID);
        timer993451.innerHTML = "10";
        showModalElements();
    } else {
        hideModalElements();
        if (!timeoutDisabled) {
            startTimer();
        }
    }
}

////////////////////////////////////////////////////////////////////////////
// Event listeners for timer reset
////////////////////////////////////////////////////////////////////////////
let eventListenersAdded = false;

function setup() {
    if (!eventListenersAdded) {
        ["click","mousedown","keypress","DOMMouseScroll","mousewheel","touchmove","MSPointerMove"]
            .forEach(evt => window.addEventListener(evt, resetTimer, false));
        eventListenersAdded = true;
    }
    startTimer();
}

////////////////////////////////////////////////////////////////////////////
// Button styles
////////////////////////////////////////////////////////////////////////////
function updateButtonStyling(styling) {
    continueButton.style.backgroundColor = styling.continueBgColor;
    continueButton.style.color = styling.continueTextColor;
    restartButton.style.backgroundColor = styling.restartBgColor;
    restartButton.style.color = styling.restartTextColor;
}

function updateButtonCornerRadius(radiusValue) {
    continueButton.style.borderRadius = `${radiusValue}px`;
    restartButton.style.borderRadius = `${radiusValue}px`;
}

function updateTimeoutDuration(durationSeconds) {
    timeOutTotalTime = durationSeconds * 1000;
    if (!timeoutDisabled && !isPreviewingModal) {
        clearTimeout(timeoutID);
        startTimer();
    }
}

function handleTimeoutToggle(disabled) {
    timeoutDisabled = disabled;
    
    if (disabled) {
        clearTimeout(timeoutID);
        clearInterval(intervalId);
        if (!isPreviewingModal) {
            hideModalElements();
        }
    } else if (!isPreviewingModal) {
        setup();
    }
}

////////////////////////////////////////////////////////////////////////////
// Chrome storage initialization
////////////////////////////////////////////////////////////////////////////
chrome.storage.local.get([
    'disableTimeout', 
    'lockRightClick', 
    'showResetButton', 
    'buttonStyling', 
    'cornerRadius', 
    'timeoutDuration', 
    'homeUrl'
], (result) => {
    const globalDisabled = result.disableTimeout === true;
    const homeUrl = result.homeUrl;
    const onHomePage = homeUrl && isCurrentPageHome(homeUrl);
    
    rightClickLocked = result.lockRightClick === true;

    const resetBtn = document.getElementById('reload93451');
    if (resetBtn) {
        resetBtn.classList.toggle('isVisible', result.showResetButton === true);
    }

    timeoutDisabled = globalDisabled || onHomePage;
    
    const styling = result.buttonStyling || {
        continueBgColor: '#09a49a',
        continueTextColor: '#ffffff',
        restartBgColor: '#09a49a',
        restartTextColor: '#ffffff'
    };
    updateButtonStyling(styling);
    
    updateButtonCornerRadius(result.cornerRadius || 0);
    
    const savedDuration = result.timeoutDuration || 60;
    timeOutTotalTime = savedDuration * 1000;
    
    if (!timeoutDisabled) setup();
});

////////////////////////////////////////////////////////////////////////////
// Reset timer and modal
////////////////////////////////////////////////////////////////////////////
function startTimer() {
    if (timeoutDisabled || isPreviewingModal) return;
    clearTimeout(timeoutID);
    timeoutID = setTimeout(goInactive, timeOutTotalTime);
}

function resetTimer(event) {
    if (isPreviewingModal) return;
    if (event && event.target.id === 'restart993451') return;
    
    hideModalElements();
    clearInterval(intervalId);
    clearTimeout(timeoutID);
    
    if (!timeoutDisabled) startTimer();
}

function goInactive() {
    if (timeoutDisabled || isPreviewingModal) return;
    
    showModalElements();
    
    timeLeft = 10;
    timer993451.innerHTML = String(timeLeft);
    
    intervalId = setInterval(() => {
        timeLeft--;
        timer993451.innerHTML = String(timeLeft);
        
        if (timeLeft <= 0) {
            clearInterval(intervalId);
            intervalId = null;
            reloadPageOrRedirect();
            return;
        }
    }, 1000);
}

////////////////////////////////////////////////////////////////////////////
// Right-Click & Keyboard Shortcut Lock
////////////////////////////////////////////////////////////////////////////

// 1. Block Right-Click Context Menu globally when locked
window.addEventListener('contextmenu', function (e) {
    if (!rightClickLocked) return;
    e.preventDefault();
    e.stopPropagation();
}, true);

// 2. Block Keyboard Shortcuts often used to break out or open developer tools
window.addEventListener('keydown', function (e) {
    if (!rightClickLocked) return;

    // F12 (DevTools)
    if (e.key === 'F12') {
        e.preventDefault();
    }
    // Ctrl+Shift+I / Cmd+Option+I (Inspect Element)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
    }
    // Ctrl+Shift+J / Cmd+Option+J (Console)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
    }
    // Ctrl+U (View Source)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
        e.preventDefault();
    }
    // Ctrl+P (Print)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
    }
}, true);