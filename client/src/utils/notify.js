import Swal from "sweetalert2";
import "./notify.css";

const showNotification = (icon, title, text, options = {}) => {
  return Swal.fire({
    icon,
    title,
    text,
    position: "center",
    backdrop: "rgba(15, 23, 42, 0.55)",
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    customClass: {
      popup: "jre-popup",
      title: "jre-popup-title",
      htmlContainer: "jre-popup-text",
      timerProgressBar: "jre-popup-progress",
    },
    ...options,
  });
};

const notify = {
  success: (title, text) =>
    showNotification("success", title, text),

  error: (title, text) =>
    showNotification("error", title, text, {
      showConfirmButton: true,
      confirmButtonText: "OK",
      timer: undefined,
      confirmButtonColor: "#2563eb",
    }),

  warning: (title, text) =>
    showNotification("warning", title, text, {
      showConfirmButton: true,
      confirmButtonText: "OK",
      timer: undefined,
      confirmButtonColor: "#2563eb",
    }),

  info: (title, text) =>
    showNotification("info", title, text),
};

export default notify;