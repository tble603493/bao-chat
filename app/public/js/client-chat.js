const socket = io();

document.getElementById("form-messages").addEventListener("submit", (e) => {
    e.preventDefault();
    const messageText = document.getElementById("input-message").value;
    const acknowledgements = (errors) => {
        if (errors) {
            return alert("message invalid!");
        }
        console.log("sent message successfully!");
    };

    socket.emit(
        "send message from client to server",
        messageText,
        acknowledgements
    );
});

socket.on("send message from server to client", (message) => {
    console.log(message);
    const { createAt, messageText, username: sender } = message;
    const htmlContent = document.getElementById("app__messages").innerHTML;
    const { username: me } = params;
    const isMe = me === sender;
    let messagesElement = "";
    if (isMe) {
        messagesElement = `
                    <div class="message-item-me">
                        <div class="message__row1">
                            <p class="message__name">${me}</p>
                            <p class="message__date">${createAt}</p>
                        </div>
                        <div class="message__row2">
                            <p class="message__content">
                                ${messageText}
                            </p>
                        </div>
                    </div>
    `;
    } else {
        messagesElement = `
                    <div class="message-item">
                        <div class="message__row1">
                            <p class="message__name">${sender}</p>
                            <p class="message__date">${createAt}</p>
                        </div>
                        <div class="message__row2">
                            <p class="message__content">
                                ${messageText}
                            </p>
                        </div>
                    </div>
    `;
    }
    let contentRender = htmlContent + messagesElement;
    document.getElementById("app__messages").innerHTML = contentRender;

    document.getElementById("input-message").value = "";
});

document.getElementById("btn-share-location").addEventListener("click", () => {
    if (!navigator.geolocation) {
        return alert("Browser don't support to share location");
    }
    navigator.geolocation.getCurrentPosition((position) => {
        console.log(position);
        const { latitude, longitude } = position.coords;
        socket.emit("share location from client to server", {
            latitude,
            longitude,
        });
    });
});

socket.on("share location from server to client", (data) => {
    const { createAt, messageText, username: sender } = data;
    const htmlContent = document.getElementById("app__messages").innerHTML;
    const { username: me } = params;
    const isMe = me === sender;
    let messagesElement = "";
    if (isMe) {
        messagesElement = `
                    <div class="message-item-me">
                        <div class="message__row1">
                            <p class="message__name">${me}</p>
                            <p class="message__date">${createAt}</p>
                        </div>
                        <div class="message__row2">
                            <p class="message__content">
                                <a href='${messageText}'>Location of ${me}</a>
                            </p>
                        </div>
                    </div>
    `;
    } else {
        messagesElement = `
                    <div class="message-item">
                        <div class="message__row1">
                            <p class="message__name">${sender}</p>
                            <p class="message__date">${createAt}</p>
                        </div>
                        <div class="message__row2">
                            <p class="message__content">
                                <a href='${messageText}'>Location of ${sender}</a>
                            </p>
                        </div>
                    </div>
    `;
    }
    let contentRender = htmlContent + messagesElement;
    document.getElementById("app__messages").innerHTML = contentRender;
    console.log(linkLocation);
});

const queryString = location.search;
const params = Qs.parse(queryString, {
    ignoreQueryPrefix: true,
});
const { room, username } = params;
socket.emit("join room from client to server", { room, username });

document.getElementById("app__title").innerHTML = room;

socket.on("send user list from server to client", (userList) => {
    console.log(userList);
    let contentHtml = "";
    userList.map((user) => {
        contentHtml += `
        <li class="app__item-user">
        ${user.username}</li>
        `;
    });
    document.getElementById("app__list-user--content").innerHTML = contentHtml;
});
