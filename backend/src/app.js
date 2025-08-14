import express from "express";
import cors from "cors";
import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { connectToDatabase } from "./util/connect.js";
import { TeacherLogin } from "./controllers/login.js";
import { createPoll, voteOnOption, getPolls } from "../src/controllers/poll.js";

dotenv.config();

connectToDatabase();
const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

let votes = {};
let connectedUsers = {}; // socket.id -> username mapping
let bannedUsers = new Set();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Register user on login
  socket.on("joinChat", ({ username }) => {
    if (bannedUsers.has(username)) {
      console.log("Yoh have been kicked out");
      
      socket.emit("kickedOut", { message: "You have been kicked out." });
      setTimeout(() => socket.disconnect(true), 50);
      return;
    }
    connectedUsers[socket.id] = username;
    io.emit("participantsUpdate", Object.values(connectedUsers));
  });

  // Handle Kick Out
  socket.on("kickOut", (usernameToKick) => {
    const socketIdToKick = Object.keys(connectedUsers).find(
      (id) => connectedUsers[id] === usernameToKick
    );

    if (socketIdToKick) {
      bannedUsers.add(usernameToKick); // prevent rejoining
      const userSocket = io.sockets.sockets.get(socketIdToKick);
      if (userSocket) {
         console.log("Yoh have been kicked out useremt");
        userSocket.emit("kickedOut", { message: "You have been kicked out." });
        setTimeout(() => userSocket.disconnect(true), 50); // delay to ensure event is sent
      }
      delete connectedUsers[socketIdToKick];
      io.emit("participantsUpdate", Object.values(connectedUsers));
    }
  });

  socket.on("submitAnswer", (answerData) => {
    // Prevent vote submission if user is not connected or has been kicked
    console.log(connectedUsers);
    if (!connectedUsers[socket.id]) {
      
      console.warn(`Kicked or unknown user tried to submit: ${socket.id}`);
      return;
    }

    votes[answerData.option] = (votes[answerData.option] || 0) + 1;
    voteOnOption(answerData.pollId, answerData.option);
    io.emit("pollResults", votes);
  });

  // Handle Poll Creation
  socket.on("createPoll", async (pollData) => {
    votes = {};
    console.log(connectedUsers);
    const poll = await createPoll(pollData);
    io.emit("pollCreated", poll);
  });

  socket.on("chatMessage", (message) => {
    io.emit("chatMessage", message);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    delete connectedUsers[socket.id];
    io.emit("participantsUpdate", Object.values(connectedUsers));
  });
});

app.get("/", (req, res) => {
  res.send("Polling System Backend");
});

app.post("/teacher-login", (req, res) => {
  TeacherLogin(req, res);
});

app.get("/polls/:teacherUsername", (req, res) => {
  getPolls(req, res);
});

server.listen(port, () => {
  console.log(`Server running on port ${port}...`);
});
