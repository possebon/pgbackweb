export function initHelpers() {
  function debounce(fn, delayMilliseconds) {
    let timeoutInstance;
    return function (...args) {
      clearTimeout(timeoutInstance);
      timeoutInstance = setTimeout(() => {
        fn.apply(this, args);
      }, delayMilliseconds);
    };
  }

  function copyToClipboard(textToCopy) {
    const successMessage = "Text copied";
    const errorMessage = "Error copying text";

    /* First, try the modern approach */
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          toaster.success(successMessage);
        })
        .catch((err) => {
          console.error(errorMessage, err);
          toaster.error(errorMessage);
        });
    }

    /* Fallback: use execCommand("copy") method */
    const textArea = document.createElement("textarea");
    textArea.value = textToCopy;

    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand("copy");
      if (successful) {
        toaster.success(successMessage);
      } else {
        console.error("Fallback", errorMessage);
        toaster.error(errorMessage);
      }
    } catch (err) {
      console.error("Fallback", errorMessage, err);
      toaster.error(errorMessage);
    }

    document.body.removeChild(textArea);
  }

  function textareaAutoGrow(element) {
    if (!element?.style) return;
    element.style.height = "1px";
    element.style.height = element.scrollHeight + 2 + "px";
  }

  function formatJson(inJSON) {
    if (typeof inJSON !== "string" || inJSON === "") return inJSON;
    try {
      return JSON.stringify(JSON.parse(inJSON), null, 2);
    } catch {
      return inJSON;
    }
  }

  function handleSlimSelectValidation() {
    // Handle validation for slim-select hidden elements
    document.addEventListener('submit', function(e) {
      const form = e.target;

      // Find all required select elements that are hidden by SlimSelect
      const hiddenSelects = form.querySelectorAll('select[required][data-id]');

      for (const select of hiddenSelects) {
        // Skip if the element is inside a hidden Alpine.js template or not visible
        // Check if element or any parent has display: none or is in Alpine template
        let isAlpineHidden = false;
        let checkElement = select;
        while (checkElement && checkElement !== form) {
          const style = window.getComputedStyle(checkElement);
          if (style.display === 'none' && !checkElement.hasAttribute('data-id')) {
            // It's hidden by Alpine or other means (not by SlimSelect)
            isAlpineHidden = true;
            break;
          }
          checkElement = checkElement.parentElement;
        }

        // Only validate if not hidden by Alpine.js
        if (!isAlpineHidden && (!select.value || select.value === '')) {
          e.preventDefault();

          // Get the label text for a better error message
          let fieldLabel = 'This field';
          const label = form.querySelector(`label[for="${select.id}"]`);
          if (label) {
            const labelText = label.textContent.trim();
            // Remove asterisk if present
            fieldLabel = labelText.replace('*', '').trim();
          }

          // Show error notification
          toaster.error(`${fieldLabel} is required`);

          // Try to focus on the SlimSelect element
          const slimSelectMain = select.parentElement?.querySelector('.ss-main');
          if (slimSelectMain) {
            slimSelectMain.scrollIntoView({ behavior: 'smooth', block: 'center' });
            slimSelectMain.focus();
          }

          return false;
        }
      }
    }, true); // Use capture phase to intercept before default validation

    // Also prevent the browser's built-in validation message for hidden selects
    document.addEventListener('invalid', function(e) {
      const element = e.target;

      // If it's a hidden select with SlimSelect
      if (element.tagName === 'SELECT' &&
          element.hasAttribute('data-id') &&
          element.offsetParent === null) {
        e.preventDefault();

        // Get the label text for a better error message
        let fieldLabel = 'This field';
        const form = element.closest('form');
        if (form) {
          const label = form.querySelector(`label[for="${element.id}"]`);
          if (label) {
            const labelText = label.textContent.trim();
            // Remove asterisk if present
            fieldLabel = labelText.replace('*', '').trim();
          }
        }

        // Show error notification
        toaster.error(`${fieldLabel} is required`);

        // Try to focus on the SlimSelect element
        const slimSelectMain = element.parentElement?.querySelector('.ss-main');
        if (slimSelectMain) {
          slimSelectMain.scrollIntoView({ behavior: 'smooth', block: 'center' });
          slimSelectMain.focus();
        }
      }
    }, true);
  }

  window.debounce = debounce;
  window.copyToClipboard = copyToClipboard;
  window.textareaAutoGrow = textareaAutoGrow;
  window.formatJson = formatJson;

  // Initialize SlimSelect validation handler
  handleSlimSelectValidation();
}
