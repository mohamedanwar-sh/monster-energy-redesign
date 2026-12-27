export const selectFlavor = (name) => {
  window.dispatchEvent(new CustomEvent("select-flavor", { detail: name }));
};
