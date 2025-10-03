// Custom modal functions to replace SweetAlert2
// This file was renamed but kept for compatibility
export function initSweetAlert2() {
  const defaultConfig = {
    icon: "info",
    confirmButtonText: "Okay",
    cancelButtonText: "Cancel",
  };

  async function swalAlert(text) {
    return await window.Swal.fire({
      ...defaultConfig,
      title: text,
    });
  }

  async function swalConfirm(text) {
    return await window.Swal.fire({
      ...defaultConfig,
      icon: "question",
      title: text,
      confirmButtonText: "Confirm",
      showCancelButton: true,
    });
  }

  window.swalAlert = swalAlert;
  window.swalConfirm = swalConfirm;
}
