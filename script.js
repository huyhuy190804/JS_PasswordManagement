const addBtn = document.getElementById("add-btn");
const closeBtn = document.getElementById("close-btn");
const modalCloseBtn = document.getElementById("modal-close-btn");
const saveBtn = document.getElementById("save-btn");
const formDialog = document.getElementById("form-dialog");
const websiteInput = document.getElementById("website-input");
const usernameInput = document.getElementById("username-input");
const passwordInput = document.getElementById("password-input");
const passwordList = document.getElementById("password-list");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
let passwordData = JSON.parse(localStorage.getItem("passwordData")) || [];
let idItem = null;
//luu vao local storage
const saveData = () => {
  localStorage.setItem("passwordData", JSON.stringify(passwordData));
};
addBtn.addEventListener("click", () => {
  formDialog.showModal();
  websiteInput.value = "";
  usernameInput.value = "";
  passwordInput.value = "";
});

closeBtn.addEventListener("click", () => formDialog.close());
modalCloseBtn.addEventListener("click", () => formDialog.close());
saveBtn.addEventListener("click", (e) => {
  e.preventDefault();
  const website = websiteInput.value.trim();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();
  if (!website || !username || !password) {
    alert("Vui lòng nhập đầy đủ thông tin");
    return;
  }

  //nếu đang chỉnh sửa
  if (idItem !== null) {
    passwordData[idItem].website = website;
    passwordData[idItem].username = username;
    passwordData[idItem].password = password;
    saveData();
    renderData();
    formDialog.close();
    idItem = null;
    return;
  } else {
    //thêm mới
    passwordData.push({ website, username, password });
  }

  saveData();
  renderData();
  formDialog.close();
});

function renderData() {
  passwordList.innerHTML = "";
  if (passwordData.length === 0) {
    emptyState.style.display = "block";
    passwordList.style.display = "none";
    return;
  }
  emptyState.style.display = "none";
  passwordList.style.display = "grid";
  let filteredData = passwordData;
  const searchTerm = searchInput.value.toLowerCase();
  filteredData = passwordData.filter((item) =>
    item.website.toLowerCase().includes(searchTerm)
  );
  filteredData.sort((a, b) => a.website.localeCompare(b.website));

  //if filteredData is empty show empty state
  if (filteredData.length === 0) {
    emptyState.style.display = "block";
  }

  filteredData.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "password-card";

    card.innerHTML = `
      <div class="password-card__header">
        <div>
          <h3 class="password-card__site">${item.website}</h3>
          <p class="password-card__username">${item.username}</p>
        </div>

        <div class="password-card__actions">
          <button class="icon-btn icon-btn--edit" onclick="editPassword(${index})" data-index="${index}">
            <i class="fas fa-edit"></i>
          </button>
          <button class="icon-btn icon-btn--delete" data-index="${index}">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>

      <div class="password-card__password">
        <div class="password-card__text password-card__hidden" data-hidden="true" data-index="${index}">
          ••••••••
        </div>

        <button class="icon-btn icon-btn--view" data-index="${index}">
          <i class="fas fa-eye"></i>
        </button>

        <button class="icon-btn icon-btn--copy" data-index="${index}">
          <i class="fas fa-copy"></i>
        </button>
      </div>
    `;

    passwordList.appendChild(card);
  });
}
passwordList.addEventListener("click", (e) => {
  const viewBtn = e.target.closest(".icon-btn--view");
  const copyBtn = e.target.closest(".icon-btn--copy");
  const deleteBtn = e.target.closest(".icon-btn--delete");

  // HIỆN / ẨN MẬT KHẨU
  if (viewBtn) {
    const index = viewBtn.dataset.index;
    const password = passwordData[index].password;
    const textElement = viewBtn.parentElement.querySelector(
      ".password-card__text"
    );
    const icon = viewBtn.querySelector("i");

    if (textElement.dataset.hidden === "true") {
      textElement.textContent = password;
      textElement.dataset.hidden = "false";
      textElement.classList.remove("password-card__hidden");
      icon.classList.remove("fa-eye");
      icon.classList.add("fa-eye-slash");
    } else {
      textElement.textContent = "••••••••";
      textElement.dataset.hidden = "true";
      textElement.classList.add("password-card__hidden");
      icon.classList.remove("fa-eye-slash");
      icon.classList.add("fa-eye");
    }
  }

  //SAO CHÉP MẬT KHẨU
  if (copyBtn) {
    const index = copyBtn.dataset.index;
    navigator.clipboard.writeText(passwordData[index].password);
    alert("Đã sao chép mật khẩu");
  }

  // XÓA MẬT KHẨU
  if (deleteBtn) {
    const index = deleteBtn.dataset.index;
    if (
      confirm(
        `Bạn có chắc chắn muốn xóa tài khoản [${passwordData[index].website}] không?`
      )
    ) {
      passwordData.splice(index, 1);
      localStorage.setItem("passwordData", JSON.stringify(passwordData));
      renderData();
    }
  }
});
//tim kiem
searchInput.addEventListener("input", () => {
  renderData();
});
renderData();

function editPassword(index) {
  const password = passwordData[index];
  websiteInput.value = password.website;
  usernameInput.value = password.username;
  passwordInput.value = password.password;
  saveBtn.textContent = "Cập nhật";
  saveBtn.dataset.index = index;
  idItem = index;
  formDialog.showModal();
}
