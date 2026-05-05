import express from "express";
import { Server } from "socket.io";
import cors from "cors";
import http from "http";
import { config } from "./config.js";
import { chatModel } from "./chat-schema.js";
import path from "path"

const app = express();

const server = http.createServer(app);

app.use(express.static("public"));

const io = new Server(server, {
    cors:{
        origin:"*",
        methods:["POST", "GET"]
    }
})



let users = [];

io.on("connect", (socket)=>{
    console.log("Connection is established")

    socket.on("join_username", async(username)=>{
        socket.username = username;
        users.push({ id: socket.id, name: username });
        io.emit("user_count", users)

        socket.broadcast.emit("user_joined", username);

        const loadChats = await chatModel.find().sort({createdAt:1})

        socket.emit("chat_history", loadChats)
    })

    socket.on("typing", (username) => {
        socket.broadcast.emit("user_typing", username);
    });

    socket.on("stop_typing", () => {
        socket.broadcast.emit("user_stop_typing");
    });

    socket.on("send_chat", async(data)=>{
        const newChat ={
            username:socket.username,
            text:data
        }

        const saveChat = new chatModel({

            username:socket.username,
            text:data,
        })
        await saveChat.save();

        io.emit("newchat", saveChat);
    })

    socket.on("disconnect", ()=>{

        console.log("Connection is disconnected");
        users = users.filter(u => u.id !== socket.id);

        io.emit("user_count", users);

        if (socket.username) {
          socket.broadcast.emit("user_left", socket.username);
        }
    })
})

server.listen(3000, ()=>{
    console.log("App is listening on port 3000");
    config()
})