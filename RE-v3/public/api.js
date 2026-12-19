async function apiRegister(username, password, avatarUrl) {
    const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, avatar_url: avatarUrl }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Ошибка регистрации");
    return data;
}

async function apiLogin(username, password) {
    const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Ошибка входа");
    return data;
}

async function apiMe(token) {
    const res = await fetch("/api/me", {
        headers: { Authorization: "Bearer " + token },
    });
    if (!res.ok) throw new Error("Unauthorized");
    return res.json();
}

async function apiGetChats(token) {
    const res = await fetch("/api/chats", { headers: { Authorization: "Bearer " + token } });
    if (!res.ok) throw new Error("Ошибка загрузки чатов");
    return res.json();
}

async function apiHistory(token, chatId) {
    const res = await fetch(`/api/messages?limit=50&chatId=${chatId}`, {
        headers: { Authorization: "Bearer " + token },
    });
    if (!res.ok) throw new Error("Не удалось загрузить историю");
    const data = await res.json();
    return data.messages || [];
}

async function apiLogout(token) {
    try { await fetch("/api/logout", { method: "POST", headers: { Authorization: "Bearer " + token } }); } catch {}
}