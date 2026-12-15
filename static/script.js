const sendButton = document.getElementById("sendButton");
const messageInput = document.getElementById("message");
const chatBox = document.getElementById("chatBox");
const history = document.getElementById("history");
const newChatBtn = document.getElementById("newChatBtn");
const searchChat = document.getElementById("searchChat");
const themeToggle = document.getElementById("themeToggle");
const exportChats = document.getElementById("exportChat");
const uploadButton = document.getElementById("uploadButton");
const fileInput = document.getElementById("fileInput");

let chats = [];
let currentChatId = null;
let isGenerating = false;
// Save chats
function saveChats() {
    localStorage.setItem("novaChats", JSON.stringify(chats));
    localStorage.setItem("novaCurrentChat", currentChatId);
}

// Load chats
function loadChats() {

    const savedChats = localStorage.getItem("novaChats");
    const savedCurrent = localStorage.getItem("novaCurrentChat");

    if (savedChats) {

        chats = JSON.parse(savedChats);

        if (savedCurrent) {
            currentChatId = Number(savedCurrent);
        }

        renderSidebar();
        renderMessages();

    } else {

        createNewChat();

    }

}

// Create a new chat
function createNewChat() {

    const chat = {
        id: Date.now(),
        title: `Chat ${chats.length + 1}`,
        messages: []
    };

    chats.unshift(chat);
    currentChatId = chat.id;

    renderSidebar();
    renderMessages();
    saveChats();
}
function renameChat(chat, titleElement) {

    const input = document.createElement("input");

    input.type = "text";
    input.value = chat.title;
    input.className = "rename-input";

    titleElement.replaceWith(input);
    input.onclick = function(e) {
    e.stopPropagation();
};

input.ondblclick = function(e) {
    e.stopPropagation();
};

    input.focus();
    input.select();

    function saveRename() {

        const newTitle = input.value.trim();

        if (newTitle !== "") {
            chat.title = newTitle;
        }

        saveChats();
        renderSidebar();

    }

    input.addEventListener("blur", saveRename);

    input.addEventListener("keydown", function(e) {

        if (e.key === "Enter") {
            saveRename();
        }

    });

}

// Render sidebar
function renderSidebar() {

    history.innerHTML = "";

    chats.forEach(chat => {

        const item = document.createElement("div");

        item.className = "history-item";

        if (chat.id === currentChatId) {
            item.classList.add("active");
        }

        const title = document.createElement("span");
title.textContent = chat.title;
title.className = "chat-title";

title.ondblclick = function(event) {

    event.stopPropagation();

    renameChat(chat, title);

};

const menu = document.createElement("span");
menu.className = "chat-menu";
menu.textContent = "⋮";
menu.onclick = (event) =>
showChatMenu(event,chat.id);

item.appendChild(title);
item.appendChild(menu);

        item.onclick = () => {

            currentChatId = chat.id;

            renderSidebar();
            renderMessages();
            saveChats();

        };

        history.appendChild(item);

    });

}
function showChatMenu(event, chatId){

    event.stopPropagation();

    document.querySelectorAll(".chat-dropdown").forEach(menu=>menu.remove());

    const menu=document.createElement("div");
    menu.className="chat-dropdown";

    // Rename option
    const rename=document.createElement("div");
    rename.textContent="✏ Rename";

    rename.onclick=()=>{

        const chat=chats.find(c=>c.id===chatId);

        const newName=prompt("Rename chat:",chat.title);

        if(newName && newName.trim()!==""){

            chat.title=newName.trim();

            saveChats();
            renderSidebar();

        }

        menu.remove();

    };

    // Delete option
    const del=document.createElement("div");
    del.textContent="🗑 Delete";

    del.onclick=()=>{

        if(confirm("Delete this chat?")){

            chats=chats.filter(c=>c.id!==chatId);

            if(chats.length===0){

                createNewChat();

            }else{

                currentChatId=chats[0].id;

            }

            saveChats();
            renderSidebar();
            renderMessages();

        }

        menu.remove();

    };

    menu.appendChild(rename);
    menu.appendChild(del);

    document.body.appendChild(menu);

    menu.style.left=event.pageX+"px";
    menu.style.top=event.pageY+"px";

}

// Get current chat
function getCurrentChat() {

    return chats.find(chat => chat.id === currentChatId);

}
// Render messages of current chat
function renderMessages() {

    chatBox.innerHTML = "";

    const currentChat = getCurrentChat();

    if (!currentChat) return;

    if (currentChat.messages.length === 0) {

        const welcome = document.createElement("div");

        welcome.className = "message bot";

        welcome.innerHTML = `
            👋 <strong>Hello!</strong><br><br>
            I'm Nova AI.<br>
            How can I help you today?
        `;

        chatBox.appendChild(welcome);

        return;
    }

    currentChat.messages.forEach(msg => {

        displayMessage(msg.text, msg.sender, msg.time);

    });

}

// Display one message
function displayMessage(text, sender, time = null) {

    const row = document.createElement("div");

    row.classList.add("message-row");

    row.classList.add(sender === "user" ? "user-row" : "bot-row");

    const avatar = document.createElement("div");

    avatar.classList.add("avatar");

    if (sender === "user") {

        avatar.classList.add("user-avatar");

        avatar.textContent = "AF";

    } else {

        avatar.classList.add("bot-avatar");

        avatar.textContent = "AI";

    }

    const message = document.createElement("div");

    message.classList.add("message");

    message.classList.add(sender);

   if (sender === "bot") {

    message.innerHTML = marked.parse(text);
  message.querySelectorAll("pre").forEach((pre) => {

    const code = pre.querySelector("code");

    hljs.highlightElement(code);

    const copyCode = document.createElement("button");

    copyCode.className = "copy-code-btn";

    copyCode.textContent = "📋";

    copyCode.onclick = async function () {

        await navigator.clipboard.writeText(code.innerText);

        copyCode.textContent = "✅";

        setTimeout(() => {

            copyCode.textContent = "📋";

        }, 2000);

    };

    pre.style.position = "relative";

    pre.appendChild(copyCode);

});

    // Create Copy Button
    const copyBtn = document.createElement("button");
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "📋 Copy";

    copyBtn.onclick = async function () {

        await navigator.clipboard.writeText(text);

        copyBtn.textContent = "✅ Copied!";

        setTimeout(() => {
            copyBtn.textContent = "📋 Copy";
        }, 2000);

    };

    message.appendChild(copyBtn);

} else {

    message.textContent = text;

}

    const timestamp = document.createElement("div");

    timestamp.className = "timestamp";

    timestamp.textContent = time || new Date().toLocaleTimeString([],{
        hour:"2-digit",
        minute:"2-digit"
    });

    message.appendChild(timestamp);

    if(sender==="user"){

        row.appendChild(message);

        row.appendChild(avatar);

    }else{

        row.appendChild(avatar);

        row.appendChild(message);

    }

    chatBox.appendChild(row);

    chatBox.scrollTop = chatBox.scrollHeight;

}
async function streamMessage(fullText) {

    const currentChat = getCurrentChat();

    if (!currentChat) return;

    const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    // Save empty bot message
    currentChat.messages.push({
        sender: "bot",
        text: "",
        time: time
    });

    // Display empty bot message
    displayMessage("", "bot", time);

    const messages = chatBox.querySelectorAll(".message.bot");
    const lastMessage = messages[messages.length - 1];

    let copyBtn = lastMessage.querySelector(".copy-btn");
    let timestamp = lastMessage.querySelector(".timestamp");

    // Remove copy button and timestamp while streaming
    if (copyBtn) copyBtn.remove();
    if (timestamp) timestamp.remove();

    let currentText = "";

    const words = fullText.split(" ");

    for (const word of words) {

        currentText += word + " ";

        lastMessage.innerHTML = marked.parse(currentText);

        chatBox.scrollTop = chatBox.scrollHeight;

        await new Promise(resolve => setTimeout(resolve, 35));
    }

    // Save final text
    currentChat.messages[currentChat.messages.length - 1].text = currentText.trim();

    // Re-render the final message (adds copy button, code highlighting, timestamp)
    renderMessages();

    saveChats();

}
// Save and display message
function addMessage(text, sender){

    const currentChat = getCurrentChat();

    if(!currentChat) return;

    const time = new Date().toLocaleTimeString([],{
        hour:"2-digit",
        minute:"2-digit"
    });

    currentChat.messages.push({
        sender,
        text,
        time
    });
    // Automatically rename chat from first user message
if (sender === "user" && currentChat.messages.length === 1) {

    currentChat.title =
        text.length > 30
            ? text.substring(0, 30) + "..."
            : text;

    renderSidebar();

}

    displayMessage(text,sender,time);
    saveChats();

}
async function sendMessage() {

    if (isGenerating) return;

    const currentChat = getCurrentChat();

    if (!currentChat) return;

    const userMessage = messageInput.value.trim();

    if (userMessage === "") return;

    isGenerating = true;
    sendButton.disabled = true;

    // Save and display user message
    addMessage(userMessage, "user");

    messageInput.value = "";
    messageInput.style.height = "55px";

    // Typing indicator
    const typingRow = document.createElement("div");
    typingRow.className = "message-row bot-row";

    const avatar = document.createElement("div");
    avatar.className = "avatar bot-avatar";
    avatar.textContent = "AI";

    const typingMessage = document.createElement("div");
    typingMessage.className = "message bot";

    typingMessage.innerHTML =`
        <div class="typing">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;

    typingRow.appendChild(avatar);
    typingRow.appendChild(typingMessage);

    chatBox.appendChild(typingRow);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: userMessage
            })

        });

        const data = await response.json();

        typingRow.remove();

        await
        streamMessage(data.reply);

    } catch (error) {

        typingRow.remove();

        addMessage("⚠️ Failed to get response from AI.", "bot");

    } finally {

        isGenerating = false;
        sendButton.disabled = false;
        saveChats();

    }

}
// Send button
sendButton.addEventListener("click", sendMessage);

// Enter = Send | Shift + Enter = New line
messageInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }

});

// Auto-grow textarea
messageInput.addEventListener("input", function() {

    messageInput.style.height = "auto";
    messageInput.style.height = messageInput.scrollHeight + "px";

});
newChatBtn.addEventListener("click",createNewChat);

// load saved chats (or create the first chat if none exist)
loadChats();
if (chats.length=== 0){
    createNewChat();
} else{
    renderSidebar();
    renderMessages();
    saveChats();
}
function updateThemeButton() {

    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️ Light Theme";
    } else {
        themeToggle.textContent = "🌙 Dark Theme";
    }

}
function exportCurrentChat(){

    const currentChat = getCurrentChat();

    if(!currentChat || currentChat.messages.length===0){
        alert("No messages to export.");
        return;
    }

    let text = "";

    currentChat.messages.forEach(msg=>{

        text += `${msg.sender.toUpperCase()}:\n`;
        text += `${msg.text}\n\n`;

    });

    const blob = new Blob([text], {type:"text/plain"});
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = currentChat.title + ".txt";
    a.click();

    URL.revokeObjectURL(url);

}
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){
        localStorage.setItem("theme","dark");
    }else{
        localStorage.setItem("theme","light");
    }

    updateThemeButton();

});

exportChats.addEventListener("click",exportCurrentChat);
// Restore saved theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

updateThemeButton();

uploadButton.addEventListener("click", () => {
    console.log("Upload button clicked");
    fileInput.click();
});

fileInput.addEventListener("change", (event) => {

    console.log("Change event fired");

    const file = event.target.files[0];

    if (!file) {
        console.log("No file selected");
        return;
    }

    console.log(file);

    alert("Selected file: " + file.name);

});