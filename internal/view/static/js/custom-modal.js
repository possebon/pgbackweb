// Custom Modal Implementation
// This replaces SweetAlert2 to remove the malicious library

export function initCustomModal() {
  // Get icon HTML based on type
  function getIconHTML(iconType) {
    const icons = {
      info: `
        <div class="flex justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-info shrink-0 w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 11-18 0z"></path>
          </svg>
        </div>
      `,
      question: `
        <div class="flex justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-warning shrink-0 w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
      `,
      success: `
        <div class="flex justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-success shrink-0 w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
      `,
      warning: `
        <div class="flex justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-warning shrink-0 w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
      `,
      error: `
        <div class="flex justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-error shrink-0 w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
      `
    };
    return icons[iconType] || '';
  }

  // Create modal HTML
  function createModal(config) {
    const modal = document.createElement('dialog');
    modal.className = 'modal';
    modal.id = 'custom-modal';

    const icon = config.icon ? getIconHTML(config.icon) : '';
    const showCancel = config.showCancelButton ? `<button class="btn btn-error custom-modal-cancel">${config.cancelButtonText || 'Cancel'}</button>` : '';

    modal.innerHTML = `
      <div class="modal-box rounded-box bg-base-100 text-base-content">
        ${icon}
        <h3 class="font-bold text-lg custom-modal-title">${config.title || ''}</h3>
        <div class="custom-modal-actions mt-4 flex gap-2 justify-end">
          ${showCancel}
          <button class="btn btn-primary custom-modal-confirm">${config.confirmButtonText || 'Okay'}</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button>close</button>
      </form>
    `;

    return modal;
  }

  // Show modal and return promise
  function showModal(config) {
    return new Promise((resolve) => {
      // Remove any existing modal
      const existingModal = document.getElementById('custom-modal');
      if (existingModal) {
        existingModal.remove();
      }

      // Create and show new modal
      const modal = createModal(config);
      document.body.appendChild(modal);

      const confirmBtn = modal.querySelector('.custom-modal-confirm');
      const cancelBtn = modal.querySelector('.custom-modal-cancel');
      const backdrop = modal.querySelector('.modal-backdrop button');

      // Handle confirm
      confirmBtn.addEventListener('click', () => {
        modal.close();
        modal.remove();
        resolve({ isConfirmed: true, isDenied: false, isDismissed: false });
      });

      // Handle cancel
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          modal.close();
          modal.remove();
          resolve({ isConfirmed: false, isDenied: false, isDismissed: true });
        });
      }

      // Handle backdrop click
      backdrop.addEventListener('click', () => {
        modal.remove();
        resolve({ isConfirmed: false, isDenied: false, isDismissed: true });
      });

      // Show modal
      modal.showModal();
    });
  }

  // Create Swal-like API
  const Swal = {
    fire: async function(config) {
      return await showModal(config);
    }
  };

  // Expose Swal globally for compatibility
  window.Swal = Swal;
}
