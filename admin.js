/*  NAVIGATION  */
function showSection(id) {
  document.querySelectorAll(".section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.querySelectorAll(".admin-tab").forEach(tab => tab.classList.remove("active"));
}

/* MODAL FUNCTIONS  */
function editMenuItem(item) {
  document.getElementById("edit_item_id").value = item.id;
  document.getElementById("edit_item_name").value = item.name;
  document.getElementById("edit_item_price").value = item.price;
  document.getElementById("edit_item_category").value = item.category;
  document.getElementById("editMenuModal").style.display = "flex";
}
function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

/*  UPDATE MENU  */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("editMenuForm");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(form);
      fetch("update_menu.php", { method: "POST", body: fd, credentials: "same-origin" })
        .then(r => r.json())
        .then(data => {
          alert(data.message);
          if (data.status === "success") {
            closeModal("editMenuModal");
            location.reload();
          }
        })
        .catch(err => console.error(err));
    });
  }
});

/*  DELETE MENU  */
function deleteMenuItem(id) {
  if (!confirm("Delete this menu item?")) return;
  const fd = new FormData();
  fd.append("id", id);
  fetch("delete_menu.php", { method: "POST", body: fd, credentials: "same-origin" })
    .then(r => r.json())
    .then(data => {
      alert(data.message || (data.status === "success" ? "Deleted" : "Error"));
      if (data.status === "success") location.reload();
    })
    .catch(err => console.error(err));
}
