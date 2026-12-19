const div_auth = document.getElementById("auth-container");
const div_login = document.getElementById("login");
const name_login = document.getElementById("name-login");
const pass_login = document.getElementById("password-login");
const enter_login = document.getElementById("enter-login");
const to_register = document.getElementById("to-register");
const error_login = document.getElementById("error-login");

const div_register = document.getElementById("register");
const name_register = document.getElementById("name-register");
const pass_register1 = document.getElementById("password-login1");
const pass_register2 = document.getElementById("password-login2");
const enter_register = document.getElementById("enter-register");
const to_login = document.getElementById("to-login");
const error_register = document.getElementById("error-register");

const div_chat = document.getElementById("chat");
const span_username = document.getElementById("username");
const span_user_id = document.getElementById("user-id");
const my_avatar_img = document.getElementById("my-avatar");
const span_status = document.getElementById("status");
const logout_btn = document.getElementById("logout");

const div_messages = document.getElementById("messages");
const div_no_chats = document.getElementById("no-chats-message");
const footer_chat = document.getElementById("chat-footer");
const text = document.getElementById("text");
const send_btn = document.getElementById("send");

const attach_btn = document.getElementById("attach-btn");
const file_input = document.getElementById("file-input");

const sidebar = document.getElementById("sidebar");
const sidebar_overlay = document.getElementById("sidebar-overlay");
const open_sidebar_btn = document.getElementById("open-sidebar");
const close_sidebar_btn = document.getElementById("close-sidebar");
const chat_list_container = document.getElementById("chat-list");
const current_chat_title = document.getElementById("current-chat-title");


const image_modal = document.getElementById("image-modal");
const modal_image = document.getElementById("modal-image");
const close_modal = document.getElementById("close-modal");

const file_modal = document.getElementById("file-modal");
const close_file_modal = document.getElementById("close-file-modal");
const file_preview_container = document.getElementById("file-preview-container");
const file_info = document.getElementById("file-info");
const file_caption = document.getElementById("file-caption");
const send_file_btn = document.getElementById("send-file-btn");

const create_chat_btn = document.getElementById("create-chat-btn");
const create_chat_modal = document.getElementById("create-chat-modal");
const new_chat_title = document.getElementById("new-chat-title");
const confirm_create_chat = document.getElementById("confirm-create-chat");
const cancel_create_chat = document.getElementById("cancel-create-chat");

const add_member_btn = document.getElementById("add-member-btn");
const add_member_modal = document.getElementById("add-member-modal");
const new_member_id = document.getElementById("new-member-id");
const confirm_add_member = document.getElementById("confirm-add-member");
const cancel_add_member = document.getElementById("cancel-add-member");

const edit_username_btn = document.getElementById("edit-username-btn");
const edit_profile_modal = document.getElementById("edit-profile-modal");
const edit_avatar_preview = document.getElementById("edit-avatar-preview");
const new_username_input = document.getElementById("new-username");
const confirm_edit_profile = document.getElementById("confirm-edit-profile");
const cancel_edit_profile = document.getElementById("cancel-edit-profile");

const upload_avatar_btn = document.getElementById("upload-avatar-btn");
const avatar_file_input = document.getElementById("avatar-file-input");

const avatar_options = document.querySelectorAll(".avatar-option");
let selected_registration_avatar = "/avatars/default1.png";

const members_btn = document.getElementById("members-btn");
const members_modal = document.getElementById("members-modal");
const members_list = document.getElementById("members-list");
const close_members_modal = document.getElementById("close-members-modal");
const leave_chat_btn = document.getElementById("leave-chat-btn");

// Новые элементы для друзей
const friends_btn = document.getElementById("friends-btn");
const friends_modal = document.getElementById("friends-modal");
const close_friends_modal = document.getElementById("close-friends-modal");
const friends_list_container = document.getElementById("friends-list-container");
const friend_id_input = document.getElementById("friend-id-input");
const add_friend_btn = document.getElementById("add-friend-btn");

// Элементы для редактирования сообщений и названия чата
const rename_chat_btn = document.getElementById("rename-chat-btn");
const rename_chat_modal = document.getElementById("rename-chat-modal");
const rename_chat_input = document.getElementById("rename-chat-input");
const confirm_rename_chat = document.getElementById("confirm-rename-chat");
const cancel_rename_chat = document.getElementById("cancel-rename-chat");
const undo_delete_bar = document.getElementById("undo-delete-bar");
const undo_delete_btn = document.getElementById("undo-delete-btn");
const undo_timer_bar = document.getElementById("undo-timer-bar");

// Элементы для модалки редактирования сообщения
const edit_message_modal = document.getElementById("edit-message-modal");
const edit_message_input = document.getElementById("edit-message-input");
const confirm_edit_message = document.getElementById("confirm-edit-message");
const cancel_edit_message = document.getElementById("cancel-edit-message");

// Элемент прелоадера
const preloader = document.getElementById("preloader");

let chat_name = "";
let token = "";
let syncTimer, historyKey="", revision=0, sending=false, lastTyping=0;
let current_chat_id = null;
let current_chat_owner_id = null;
let my_user_id = null;
let my_user_role = "";
let my_avatar_url = "/avatars/default1.png";
let reconnect_timer = null;
let selected_file = null;
let lastMessageDate = null;
let typingTimeout = null;
let pendingDeleteId = null;
let pendingDeleteTimer = null;
let undoAnimationFrame = null;
let isAdminOfCurrentChat = false;

// Переменные для редактирования сообщения
let editingMessageId = null;
let editingMessageOriginalText = "";

const ROLES_RU = {
    'all_owner': 'Создатель',
    'owner': 'Владелец',
    'admin': 'Админ',
    'member': 'Участник',
    'user': 'Пользователь'
};

function getDateDividerText(dateObj) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const y = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

    if (d.getTime() === t.getTime()) return "Сегодня";
    if (d.getTime() === y.getTime()) return "Вчера";
    
    const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return dateObj.toLocaleDateString("ru-RU", options);
}

avatar_options.forEach(img => {
    img.addEventListener("click", () => {
        avatar_options.forEach(i => i.classList.remove("active"));
        img.classList.add("active");
        selected_registration_avatar = img.dataset.src;
    });
});

// --- Модалки ---
close_modal.addEventListener("click", () => image_modal.classList.add("hidden"));
image_modal.addEventListener("click", (e) => { if (e.target === image_modal) image_modal.classList.add("hidden"); });

function close_file_modal_fn() {
    file_modal.classList.add("hidden");
    selected_file = null;
    file_input.value = "";
    file_preview_container.innerHTML = "";
    file_info.textContent = "";
    file_caption.value = "";
}
close_file_modal.addEventListener("click", close_file_modal_fn);
file_modal.addEventListener("click", (e) => { if (e.target === file_modal) close_file_modal_fn(); });

close_members_modal.addEventListener("click", () => members_modal.classList.add("hidden"));
members_modal.addEventListener("click", (e) => { if (e.target === members_modal) members_modal.classList.add("hidden"); });

// --- Друзья ---
friends_btn.addEventListener("click", () => {
    friends_modal.classList.remove("hidden");
    loadFriends();
});
close_friends_modal.addEventListener("click", () => friends_modal.classList.add("hidden"));

add_friend_btn.addEventListener("click", async () => {
    const friendId = friend_id_input.value.trim();
    if (!friendId) return alert("Введите ID пользователя");
    try {
        const res = await fetch("/api/friends/request", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
            body: JSON.stringify({ friendId })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        alert("Заявка отправлена!");
        friend_id_input.value = "";
        loadFriends();
    } catch (e) { alert("Ошибка: " + e.message); }
});

async function loadFriends(quiet=false) {
    if(!quiet)friends_list_container.innerHTML = "Загрузка...";
    try {
        const res = await fetch("/api/friends", { headers: { "Authorization": "Bearer " + token } });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        friends_list_container.innerHTML = "";

        if (data.requests.length > 0) {
            const title = document.createElement("h4");
            title.textContent = "Входящие заявки";
            friends_list_container.appendChild(title);

            data.requests.forEach(r => {
                if (!r.is_incoming) return; // Показываем только входящие
                const div = document.createElement("div");
                div.className = "friend-item";
                div.innerHTML = `
                    <img src="${r.avatar_url}">
                    <span>${escapeHtml(r.username)}</span>
                    <button class="accept-friend-btn" data-id="${r.id}">Принять</button>
                `;
                friends_list_container.appendChild(div);
            });
        }

        if (data.friends.length > 0) {
            const title = document.createElement("h4");
            title.textContent = "Друзья";
            friends_list_container.appendChild(title);

            data.friends.forEach(f => {
                const div = document.createElement("div");
                div.className = "friend-item";
                div.innerHTML = `
                    <img src="${f.avatar_url}">
                    <span>${escapeHtml(f.username)}</span>
                    <button class="block-friend-btn" data-id="${f.id}" title="Заблокировать">🚫</button>
                `;
                friends_list_container.appendChild(div);
            });
        }

        if (data.blocked.length > 0) {
            const title = document.createElement("h4");
            title.textContent = "Заблокированные";
            friends_list_container.appendChild(title);

            data.blocked.forEach(b => {
                const div = document.createElement("div");
                div.className = "friend-item";
                div.innerHTML = `
                    <img src="${b.avatar_url}">
                    <span>${escapeHtml(b.username)}</span>
                    <button class="unblock-friend-btn" data-id="${b.id}" title="Разблокировать">✅</button>
                `;
                friends_list_container.appendChild(div);
            });
        }

        document.querySelectorAll(".accept-friend-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const friendId = e.target.dataset.id;
                try {
                    const res = await fetch("/api/friends/accept", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                        body: JSON.stringify({ friendId })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error);
                    alert("Заявка принята! Создан личный чат.");
                    loadFriends();
                    await load_chats();
                    friends_modal.classList.add("hidden"); chat_list_container.querySelector('[data-id="'+data.chat_id+'"]')?.click();
                } catch (err) { alert("Ошибка: " + err.message); }
            });
        });

        document.querySelectorAll(".block-friend-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const friendId = e.target.dataset.id;
                if (!confirm("Заблокировать этого пользователя? Чат будет удален.")) return;
                try {
                    const res = await fetch("/api/friends/block", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                        body: JSON.stringify({ friendId })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error);
                    loadFriends();
                    await load_chats();
                } catch (err) { alert("Ошибка: " + err.message); }
            });
        });

        document.querySelectorAll(".unblock-friend-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const friendId = e.target.dataset.id;
                try {
                    const res = await fetch("/api/friends/unblock", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                        body: JSON.stringify({ friendId })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error);
                    loadFriends();
                } catch (err) { alert("Ошибка: " + err.message); }
            });
        });

    } catch (e) {
        friends_list_container.textContent = "Ошибка: " + e.message;
    }
}

// --- Создание чата ---
create_chat_btn.addEventListener("click", () => {
    new_chat_title.value = "";
    create_chat_modal.classList.remove("hidden");
    new_chat_title.focus();
});
cancel_create_chat.addEventListener("click", () => create_chat_modal.classList.add("hidden"));

confirm_create_chat.addEventListener("click", async () => {
    const title = new_chat_title.value.trim();
    if (!title) return alert("Введите название");

    try {
        const res = await fetch("/api/chats", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
            body: JSON.stringify({ title })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        create_chat_modal.classList.add("hidden");
        await load_chats();
        select_chat(data.id, data.title, my_user_id);
    } catch (e) { alert("Ошибка: " + e.message); }
});

// --- Переименование чата ---
rename_chat_btn.addEventListener("click", () => {
    if (!current_chat_id) return;
    rename_chat_input.value = current_chat_title.textContent;
    rename_chat_modal.classList.remove("hidden");
    rename_chat_input.focus();
});
cancel_rename_chat.addEventListener("click", () => rename_chat_modal.classList.add("hidden"));

confirm_rename_chat.addEventListener("click", async () => {
    const newTitle = rename_chat_input.value.trim();
    if (!newTitle) return alert("Введите название");

    try {
        const res = await fetch("/api/rename-chat", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
            body: JSON.stringify({ chatId: current_chat_id, title: newTitle })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        current_chat_title.textContent = newTitle;
        rename_chat_modal.classList.add("hidden");
        await load_chats();
    } catch (e) { alert("Ошибка: " + e.message); }
});

// --- Редактирование сообщения ---
cancel_edit_message.addEventListener("click", () => edit_message_modal.classList.add("hidden"));
confirm_edit_message.addEventListener("click", () => {
    const newText = edit_message_input.value.trim();
    if (newText && newText !== editingMessageOriginalText) {
        eventPost({type:"edit_message",messageId:editingMessageId,text:newText});
    }
    edit_message_modal.classList.add("hidden");
});

// --- Добавление участника ---
add_member_btn.addEventListener("click", () => {
    new_member_id.value = "";
    add_member_modal.classList.remove("hidden");
    new_member_id.focus();
});
cancel_add_member.addEventListener("click", () => add_member_modal.classList.add("hidden"));

confirm_add_member.addEventListener("click", async () => {
    const userId = new_member_id.value.trim();
    if (!userId) return alert("Введите ID");

    try {
        const res = await fetch("/api/add-member", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
            body: JSON.stringify({ chatId: current_chat_id, userId })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        add_member_modal.classList.add("hidden");
        alert("Участник добавлен!");
    } catch (e) { alert("Ошибка: " + e.message); }
});

// --- Список участников ---
members_btn.addEventListener("click", async () => {
    if (!current_chat_id) return;
    members_list.innerHTML = "Загрузка...";
    members_modal.classList.remove("hidden");
    leave_chat_btn.style.display = "block";

    try {
        const res = await fetch(`/api/members?chatId=${current_chat_id}`, {
            headers: { "Authorization": "Bearer " + token }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        members_list.innerHTML = "";
        
        const visibleMembers = data.members.filter(m => m.role !== 'all_owner');

        visibleMembers.forEach(m => {
            const isMe = String(m.id) === String(my_user_id);
            const isOwner = m.chat_role === 'owner';
            const isAdmin = m.chat_role === 'admin';
            
            let canRemove = false;
            if (!isMe && !isOwner) {
                if (String(current_chat_owner_id) === String(my_user_id) || my_user_role === 'all_owner') {
                    canRemove = true;
                }
            }

            let canMakeAdmin = false;
            if (!isMe && !isOwner && !isAdmin) {
                if (String(current_chat_owner_id) === String(my_user_id)) {
                    canMakeAdmin = true;
                }
            }

            let canRemoveAdmin = false;
            if (!isMe && !isOwner && isAdmin) {
                if (String(current_chat_owner_id) === String(my_user_id)) {
                    canRemoveAdmin = true;
                }
            }

            const item = document.createElement("div");
            item.className = "member-item";
            
            let roleLabel = ROLES_RU[m.chat_role] || m.chat_role;

            item.innerHTML = `
                <img src="${m.avatar_url || '/avatars/default1.png'}">
                <div class="member-info">
                    <span class="member-name">${escapeHtml(m.username)} ${isMe ? '(Вы)' : ''}</span>
                    <span class="member-role">${roleLabel}</span>
                </div>
                ${canMakeAdmin ? `<button class="make-admin-btn" data-id="${m.id}" title="Назначить админом">⭐</button>` : ''}
                ${canRemoveAdmin ? `<button class="remove-admin-btn" data-id="${m.id}" title="Снять права админа">⚡</button>` : ''}
                ${canRemove ? `<button class="remove-member-btn" data-id="${m.id}" title="Удалить">✖</button>` : ''}
            `;
            members_list.appendChild(item);
        });

        document.querySelectorAll(".make-admin-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const userId = e.target.dataset.id;
                if (!confirm("Назначить этого пользователя администратором (помощником)?")) return;

                try {
                    const res = await fetch("/api/make-admin", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                        body: JSON.stringify({ chatId: current_chat_id, userId })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error);
                    members_btn.click();
                } catch (err) { alert("Ошибка: " + err.message); }
            });
        });

        document.querySelectorAll(".remove-admin-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const userId = e.target.dataset.id;
                if (!confirm("Снять с этого пользователя права администратора?")) return;

                try {
                    const res = await fetch("/api/remove-admin", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                        body: JSON.stringify({ chatId: current_chat_id, userId })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error);
                    members_btn.click();
                } catch (err) { alert("Ошибка: " + err.message); }
            });
        });

        document.querySelectorAll(".remove-member-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const userId = e.target.dataset.id;
                if (!confirm("Вы уверены, что хотите удалить этого пользователя из чата?")) return;

                try {
                    const res = await fetch("/api/remove-member", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                        body: JSON.stringify({ chatId: current_chat_id, userId })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error);
                    e.target.closest(".member-item").remove();
                } catch (err) { alert("Ошибка: " + err.message); }
            });
        });

    } catch (err) {
        members_list.innerHTML = "Ошибка загрузки: " + err.message;
    }
});

// --- Выход из чата ---
leave_chat_btn.addEventListener("click", async () => {
    if (!current_chat_id) return;
    
    const isOwner = String(current_chat_owner_id) === String(my_user_id);
    const confirmMsg = isOwner 
        ? "Вы владелец этого чата. При выходе чат будет ПОЛНОСТЬЮ УДАЛЕН. Вы уверены?"
        : "Вы уверены, что хотите покинуть этот чат?";

    if (!confirm(confirmMsg)) return;

    try {
        const res = await fetch("/api/leave-chat", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
            body: JSON.stringify({ chatId: current_chat_id })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        members_modal.classList.add("hidden");
        current_chat_id = null;
        current_chat_title.textContent = "Выберите чат";
        div_messages.innerHTML = "";
        
        await load_chats();
        
        if (chat_list_container.children.length === 0) {
            div_no_chats.classList.remove("hidden");
            div_messages.classList.add("hidden");
            footer_chat.classList.add("hidden");
            members_btn.classList.add("hidden");
            add_member_btn.classList.add("hidden");
            rename_chat_btn.classList.add("hidden");
        }
    } catch (err) { alert("Ошибка: " + err.message); }
});


// --- Настройки профиля ---
edit_username_btn.addEventListener("click", () => {
    new_username_input.value = chat_name;
    edit_avatar_preview.src = my_avatar_url;
    edit_profile_modal.classList.remove("hidden");
    new_username_input.focus();
});
cancel_edit_profile.addEventListener("click", () => edit_profile_modal.classList.add("hidden"));

upload_avatar_btn.addEventListener("click", () => avatar_file_input.click());

avatar_file_input.addEventListener("change", async () => {
    const file = avatar_file_input.files[0];
    if (!file) return;

    try {
        const res = await fetch("/api/upload?name=" + encodeURIComponent(file.name), {
            method: "POST",
            headers: { "Authorization": "Bearer " + token, "Content-Type": "application/octet-stream" },
            body: file
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        edit_avatar_preview.src = data.url;
    } catch (e) { alert("Ошибка загрузки аватарки: " + e.message); }
    finally { avatar_file_input.value = ""; }
});

confirm_edit_profile.addEventListener("click", async () => {
    const newName = new_username_input.value.trim();
    const newAvatar = edit_avatar_preview.getAttribute("src");
    
    if (!newName) return alert("Введите имя");

    try {
        if (newName !== chat_name) {
            const res = await fetch("/api/update-username", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                body: JSON.stringify({ username: newName })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            chat_name = data.username;
            span_username.textContent = chat_name;
        }

        if (newAvatar !== my_avatar_url) {
            const res = await fetch("/api/update-avatar", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
                body: JSON.stringify({ avatarUrl: newAvatar })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            my_avatar_url = data.avatar_url;
            my_avatar_img.src = my_avatar_url;
        }

        edit_profile_modal.classList.add("hidden");
    } catch (e) { alert("Ошибка: " + e.message); }
});


function toggleSidebar(show) {
    if (show) {
        sidebar.classList.add("open");
        sidebar_overlay.classList.remove("hidden");
    } else {
        sidebar.classList.remove("open");
        sidebar_overlay.classList.add("hidden");
    }
}
open_sidebar_btn.addEventListener("click", () => toggleSidebar(true));
close_sidebar_btn.addEventListener("click", () => toggleSidebar(false));
sidebar_overlay.addEventListener("click", () => toggleSidebar(false));

init();

async function init() {
    const minLoadTime = new Promise(resolve => setTimeout(resolve, 350));

    const saved = localStorage.getItem("chat-token");
    if (!saved) { 
        await minLoadTime;
        hidePreloader();
        show_login(); 
        return; 
    }
    
    try {
        const data = await apiMe(saved);
        token = saved;
        chat_name = data.user.username;
        my_user_id = data.user.id;
        my_user_role = data.user.role;
        my_avatar_url = data.user.avatar_url || "/avatars/default1.png";
        
        await minLoadTime;
        hidePreloader();
        enter_chat();
    } catch {
        localStorage.removeItem("chat-token");
        await minLoadTime;
        hidePreloader();
        show_login();
    }
}

function hidePreloader() {
    preloader.classList.add("hidden-loader");
    setTimeout(() => preloader.remove(), 600);
}

function show_login() {
    div_auth.classList.remove("hidden");
    div_chat.classList.add("hidden");
    div_register.classList.add("hidden");
    div_login.classList.remove("hidden");
    error_login.textContent = "";
}

function show_register() {
    div_login.classList.add("hidden");
    div_register.classList.remove("hidden");
    error_register.textContent = "";
}

async function do_login() {
    const username = name_login.value.trim();
    const password = pass_login.value;
    error_login.textContent = "";
    if (!username || !password) { error_login.textContent = "Введите имя и пароль"; return; }
    try {
        const data = await apiLogin(username, password);
        apply_session(data);
    } catch (e) { error_login.textContent = e.message; }
}

async function do_register() {
    const username = name_register.value.trim();
    const p1 = pass_register1.value;
    const p2 = pass_register2.value;
    error_register.textContent = "";
    if (!username) { error_register.textContent = "Введите имя"; return; }
    if (p1.length < 6) { error_register.textContent = "Пароль минимум 6 символов"; return; }
    if (p1 !== p2) { error_register.textContent = "Пароли не совпадают"; return; }
    try {
        const data = await apiRegister(username, p1, selected_registration_avatar);
        apply_session(data);
    } catch (e) { error_register.textContent = e.message; }
}

function apply_session(data) {
    token = data.token;
    chat_name = data.user.username;
    my_user_id = data.user.id;
    my_user_role = data.user.role;
    my_avatar_url = data.user.avatar_url || "/avatars/default1.png";
    localStorage.setItem("chat-token", token);
    enter_chat();
}

async function enter_chat() {
    div_auth.classList.add("hidden");
    div_chat.classList.remove("hidden");
    
    span_username.textContent = chat_name;
    span_user_id.textContent = "ID: " + my_user_id;
    my_avatar_img.src = my_avatar_url;
    
    await load_chats();
    toggleSidebar(true); startSync();
}

async function load_chats() {
    try {
        const data = await apiGetChats(token);
        chat_list_container.innerHTML = ""; 
        
        if (data.chats.length === 0) {
            current_chat_title.textContent = "Нет доступных чатов";
            div_messages.classList.add("hidden");
            footer_chat.classList.add("hidden");
            div_no_chats.classList.remove("hidden");
            add_member_btn.classList.add("hidden");
            members_btn.classList.add("hidden");
            rename_chat_btn.classList.add("hidden");
            return;
        }

        div_no_chats.classList.add("hidden");
        div_messages.classList.remove("hidden");
        footer_chat.classList.remove("hidden");

        data.chats.forEach(c => {
            const btn = document.createElement("button");
            btn.className = "chat-item";
            btn.textContent = c.title;
            btn.dataset.id = c.id;
            btn.dataset.title = c.title;
            btn.dataset.owner = c.created_by;
            btn.dataset.personal = c.is_personal;
            btn.addEventListener("click", () => select_chat(c.id, c.title, c.created_by));
            chat_list_container.appendChild(btn);
        });
    } catch (e) {
        console.error(e);
    }
}

function select_chat(chatId, title, ownerId) {
    if(current_chat_id!==chatId)text.value="";
    current_chat_id = chatId;
    current_chat_title.textContent = title;
    current_chat_owner_id = ownerId;
    
    document.querySelectorAll(".chat-item").forEach(el => {
        if (String(el.dataset.id) === String(chatId)) el.classList.add("active");
        else el.classList.remove("active");
    });
    
    isAdminOfCurrentChat = (String(my_user_id) === String(ownerId) || my_user_role === 'all_owner');
    rename_chat_btn.classList.remove("hidden");
    add_member_btn.classList.remove("hidden");

    members_btn.classList.remove("hidden");

    historyKey=""; div_messages.replaceChildren(); load_messages(current_chat_id);
    const personal=chat_list_container.querySelector('[data-id="'+chatId+'"]')?.dataset.personal==="1";
    div_messages.classList.toggle("personal", personal);
    rename_chat_btn.classList.toggle("hidden",personal); add_member_btn.classList.toggle("hidden",personal);
    toggleSidebar(false);
}
async function load_messages(chatId){
    const seq=++revision;
    try{
        const res=await fetch('/api/messages?chatId='+chatId,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000)});
        if(seq!==revision||chatId!==current_chat_id)return;
        if(res.status===403){current_chat_id=null;div_messages.replaceChildren();await load_chats();toggleSidebar(true);return}
        if(!res.ok)throw Error();
        const data=await res.json();
        if(seq!==revision||chatId!==current_chat_id)return;
        const key=JSON.stringify(data.messages);
        if(key!==historyKey){
            const pos=div_messages.scrollTop;
            const bottom=div_messages.scrollHeight-pos-div_messages.clientHeight<70;
            historyKey=key; div_messages.replaceChildren(); lastMessageDate=null;
            for(const msg of data.messages){
                msg.time=new Date(msg.created_at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
                add_message(msg);
            }
            if(!bottom)div_messages.scrollTop=pos;
        }
        updateTypingIndicator(data.typing,!!data.typing);
        span_status.textContent='Подключено';span_status.classList.add('online');
    }catch{span_status.textContent='Переподключение';span_status.classList.remove('online')}
}
let busy=false;
async function sync(){
    if(!token||document.hidden||busy)return;
    busy=true;
    try{
        if(current_chat_id)await load_messages(current_chat_id);
        if(sidebar.classList.contains('open'))await load_chats();
        if(!friends_modal.classList.contains('hidden'))await loadFriends(true);
    }finally{busy=false}
}
function startSync(){
    clearInterval(syncTimer);syncTimer=setInterval(sync,2500);
}
document.addEventListener('visibilitychange',sync);
window.addEventListener('online',sync);
document.getElementById('invite').onclick=async()=>{
    const info='Добавь меня в RE. Мой ID: '+my_user_id+' '+location.origin+'/';
    try{if(navigator.share)await navigator.share({text:info});else{await navigator.clipboard.writeText(info);alert('Ссылка и ID скопированы')}}catch(e){if(e.name!=='AbortError')prompt('Скопируйте приглашение',info)}
};
async function eventPost(payload){
    const chatId=current_chat_id;
    try{
        const res=await fetch('/api/event',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({chatId,...payload}),signal:AbortSignal.timeout(15000)});
        if(!res.ok)throw Error((await res.json()).error);
        if(payload.type!=='typing'&&chatId===current_chat_id)await load_messages(chatId);
        return true;
    }catch(e){if(payload.type!=='typing')alert('Не удалось подтвердить отправку. '+e.message);return false}
}
function updateTypingIndicator(username, isTyping) {
    let indicator = document.getElementById("typing-indicator");
    if (isTyping) {
        if (!indicator) {
            indicator = document.createElement("div");
            indicator.id = "typing-indicator";
            indicator.className = "typing-indicator";
            div_messages.appendChild(indicator);
        }
        indicator.textContent = `${username} печатает...`;
        div_messages.scrollTop = div_messages.scrollHeight;
    } else {
        if (indicator) indicator.remove();
    }
}

async function send(){
    const value=text.value;
    if(!value.trim()||sending||!current_chat_id)return;
    sending=true;
    if(await eventPost({type:'chat',text:value})&&value===text.value)text.value='';
    sending=false;
}
text.addEventListener('input',()=>{
    if(current_chat_id&&Date.now()-lastTyping>1800){lastTyping=Date.now();eventPost({type:'typing'})}
});
attach_btn.addEventListener("click", () => file_input.click());

file_input.addEventListener("change", () => {
    const file = file_input.files[0];
    if (!file) return;

    selected_file = file;
    file_caption.value = "";
    file_preview_container.innerHTML = "";
    
    const isImage = /\.(png|jpe?g|gif|webp)$/i.test(file.name);
    if (isImage) {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        file_preview_container.appendChild(img);
    } else {
        const icon = document.createElement("div");
        icon.className = "file-icon-large";
        icon.textContent = "📄";
        file_preview_container.appendChild(icon);
    }

    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    file_info.textContent = `${file.name} (${sizeMB} МБ)`;
    file_modal.classList.remove("hidden");
});

send_file_btn.addEventListener("click", async () => {
    if (!selected_file) return;
    file_modal.classList.add("hidden");
    add_message({ type: "system", text: "Загрузка файла..." });

    try {
        const res = await fetch("/api/upload?name=" + encodeURIComponent(selected_file.name), {
            method: "POST",
            headers: { "Authorization": "Bearer " + token, "Content-Type": "application/octet-stream" },
            body: selected_file
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        const caption = file_caption.value.trim();
        const textToSend = (caption ? caption + "\n" : "") + `Файл: ${data.name} | ${data.url}`;

        await eventPost({type:"chat",text:textToSend});
    } catch (err) {
        add_message({ type: "system", text: "Ошибка загрузки: " + err.message });
    } finally {
        selected_file = null;
        file_input.value = "";
        file_caption.value = "";
        file_preview_container.innerHTML = "";
    }
});

function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function add_message(msg) {
    if (msg.type === "system") {
        const div_msg = document.createElement("div");
        div_msg.classList.add("message", "system");
        div_msg.textContent = msg.text || "";
        div_messages.appendChild(div_msg);
        div_messages.scrollTop = div_messages.scrollHeight;
        return;
    }

    const msgDate = new Date();
    const dateToParse = msg.created_at ? new Date(msg.created_at) : msgDate;
    
    const dateStr = dateToParse.toDateString();
    
    if (lastMessageDate !== dateStr) {
        lastMessageDate = dateStr;
        
        const divider = document.createElement("div");
        divider.className = "date-divider";
        divider.textContent = getDateDividerText(dateToParse);
        div_messages.appendChild(divider);
    }

    const div_msg = document.createElement("div");
    div_msg.classList.add("message");
    if (msg.id) div_msg.dataset.id = msg.id;

    const is_self = String(msg.author_id)===String(my_user_id);
    div_msg.classList.add(is_self ? "self" : "other");
    
    let text_html = escapeHtml(msg.text || "");
    const fileRegex = /(?:^|\n)Файл: (.*?) \| (\/uploads\/[a-zA-Z0-9._-]+)/;
    const match = msg.text.match(fileRegex);

    if (match) {
        const [_, fileName, fileUrl] = match;
        const isImage = /\.(png|jpe?g|gif|webp)$/i.test(fileUrl);
        const captionText = msg.text.replace(fileRegex, "").trim();
        let captionHtml = captionText ? `<div style="margin-bottom: 5px;">${escapeHtml(captionText)}</div>` : "";

        if (isImage) {
            text_html = `${captionHtml}<img src="${fileUrl}" class="chat-image" style="max-width: 250px; max-height: 250px; object-fit: cover; border-radius: 8px; cursor: pointer; display: block;">`;
        } else {
            text_html = `${captionHtml}<div style="display:flex;align-items:center;gap:5px;">📄 <a href="${fileUrl}" target="_blank" download="${escapeHtml(fileName)}" style="color:inherit;text-decoration:underline;">${escapeHtml(fileName)}</a></div>`;
        }
    }


    
    // Статус прочтения
    let statusIcon = "";
    if (is_self) {
        const readBy = msg.read_by || [];
        const isRead = readBy.some(id => String(id) !== String(my_user_id));
        statusIcon = `<span class="msg-status" aria-label="${isRead ? 'Прочитано' : 'Отправлено'}">${isRead ? '✓✓' : '✓'}</span>`;
    }

    const editedMark = msg.edited ? ' <span style="font-size:0.7rem;opacity:0.6;">(ред.)</span>' : '';

    div_msg.innerHTML = `

        <div class="msg-content">
            <div class="author">${escapeHtml(msg.author || "Аноним")}</div>
            <div class="msg-text">${text_html}${editedMark}</div>
            <div class="time">${escapeHtml(msg.time || "")} ${statusIcon}</div>
        </div>
    `;

    if (is_self && msg.id) {
        const bubble = div_msg.querySelector(".msg-content");
        const menu = document.getElementById("message-menu");
        bubble.tabIndex = 0;
        bubble.setAttribute("aria-haspopup", "dialog");
        bubble.title = "Действия с сообщением";
        function openActions(event) {
            if (event.target.closest("img, a") || window.getSelection()?.toString()) return;
            menu.showModal();
            document.getElementById("cancel-own").onclick = () => menu.close();
            document.getElementById("edit-own").onclick = () => {
                menu.close();
                editingMessageId = msg.id;
                editingMessageOriginalText = msg.text;
                edit_message_input.value = msg.text;
                edit_message_modal.classList.remove("hidden");
                edit_message_input.focus();
            };
            document.getElementById("delete-own").onclick = () => {
                menu.close();
                pendingDeleteId = msg.id;
                eventPost({type:"delete_message",messageId:msg.id});
                showUndoDeleteBar();
            };
        }
        bubble.onclick = openActions;
        bubble.onkeydown = event => {
            if (event.target === bubble && ["Enter"," "].includes(event.key)) {
                event.preventDefault();
                openActions(event);
            }
        };
    }

    const imgElement = div_msg.querySelector(".chat-image");
    if (imgElement) {
        imgElement.addEventListener("click", () => {
            modal_image.src = imgElement.src;
            image_modal.classList.remove("hidden");
        });
    }
    
    div_messages.appendChild(div_msg);
    div_messages.scrollTop = div_messages.scrollHeight;
}

// --- Логика таймера отмены удаления ---
function showUndoDeleteBar() {
    undo_delete_bar.classList.remove("hidden");
    
    // Сброс предыдущего таймера и анимации, если они были
    if (pendingDeleteTimer) clearTimeout(pendingDeleteTimer);
    if (undoAnimationFrame) cancelAnimationFrame(undoAnimationFrame);
    
    // Сброс визуальной полоски в начальное состояние
    undo_timer_bar.style.transform = "scaleX(1)";
    
    const duration = 5000; // 5 секунд
    const startTime = performance.now();
    
    // Функция плавной анимации полоски
    function animateBar(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.max(0, 1 - (elapsed / duration));
        
        undo_timer_bar.style.transform = `scaleX(${progress})`;
        
        if (progress > 0) {
            undoAnimationFrame = requestAnimationFrame(animateBar);
        }
    }
    undoAnimationFrame = requestAnimationFrame(animateBar);
    
    // Таймер для скрытия окна по истечении времени
    pendingDeleteTimer = setTimeout(() => {
        undo_delete_bar.classList.add("hidden");
        pendingDeleteId = null;
        if (undoAnimationFrame) cancelAnimationFrame(undoAnimationFrame);
    }, duration);
}

// Обработчик нажатия на кнопку "Отменить"
undo_delete_btn.addEventListener("click", () => {
    if (!pendingDeleteId) return;
    
    // Останавливаем таймер и анимацию
    if (pendingDeleteTimer) clearTimeout(pendingDeleteTimer);
    if (undoAnimationFrame) cancelAnimationFrame(undoAnimationFrame);
    
    fetch("/api/messages/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ chatId:current_chat_id,messageId: pendingDeleteId })
    }).then(res => res.json()).then(data => {
        if (data.ok) {
            historyKey=""; div_messages.replaceChildren(); load_messages(current_chat_id);
        }
    }).catch(console.error);
    
    undo_delete_bar.classList.add("hidden");
    pendingDeleteId = null;
});

enter_login.addEventListener("click", do_login);
enter_register.addEventListener("click", do_register);
to_register.addEventListener("click", show_register);
to_login.addEventListener("click", show_login);
send_btn.addEventListener("click", send);
text.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); send(); } });

logout_btn.addEventListener("click", async () => {
    if (reconnect_timer) clearTimeout(reconnect_timer);
    const old_token = token;
    token = "";
    clearInterval(syncTimer); current_chat_id=null; revision++; div_messages.replaceChildren();
    await apiLogout(old_token).catch(() => {});
    localStorage.removeItem("chat-token");
    chat_name = "";
    div_chat.classList.add("hidden");
    toggleSidebar(false);
    show_login();
});