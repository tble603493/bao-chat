const express = require("express");
const app = express();
const path = require("path");
const http = require("http");
const socketio = require("socket.io");
const formatTime = require("date-format");
const { createMessages } = require("./utils/create-messages");
const { getUserList, addUser, removeUser, findUser } = require("./utils/users");

const publicPathDirectory = path.join(__dirname, "../public");
app.use(express.static(publicPathDirectory));
const server = http.createServer(app);
const io = socketio(server);

io.on("connection", (socket) => {
    socket.on("join room from client to server", ({ room, username }) => {
        socket.join(room);

        socket.emit(
            "send message from server to client",
            createMessages(`Welcome to ${room} room`, "Admin")
        );
        socket.broadcast
            .to(room)
            .emit(
                "send message from server to client",
                createMessages(`${username} has joined ${room} room`, "Admin")
            );
        socket.on(
            "send message from client to server",
            async (messageText, callback) => {
                const { Filter } = await import("bad-words");
                const filter = new Filter();
                filter.addWords("dmm");
                if (filter.isProfane(messageText)) {
                    return callback("messageText invalid because of bad-words");
                }
                const id = socket.id;
                const user = findUser(id);
                io.to(room).emit(
                    "send message from server to client",
                    createMessages(messageText, user.username)
                );
                callback();
            }
        );
        socket.on(
            "share location from client to server",
            ({ latitude, longitude }) => {
                const linkLocation = `https://www.google.com/maps?q=${latitude},${longitude}`;
                const id = socket.id;
                const user = findUser(id);
                io.to(room).emit(
                    "share location from server to client",
                    createMessages(linkLocation, user.username)
                );
            }
        );
        const newUser = {
            id: socket.id,
            username,
            room,
        };
        addUser(newUser);
        io.to(room).emit(
            "send user list from server to client",
            getUserList(room)
        );
        socket.on("disconnect", () => {
            removeUser(socket.id);
            io.to(room).emit(
                "send user list from server to client",
                getUserList(room)
            );
            console.log("client left server");
        });
    });
});

const port = 3000;
server.listen(port, () => {
    console.log(`app run on http://localhost:${port}`);
});
