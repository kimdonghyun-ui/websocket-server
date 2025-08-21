"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const socket_io_1 = require("socket.io");
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
// ✅ 환경변수 로드
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: process.env.ALLOWED_ORIGIN || "*", // ✅ 환경변수에서 설정 가능
        methods: ["GET", "POST"],
    },
});
app.use((0, cors_1.default)());
io.on("connection", (socket) => {
    console.log("✅ 클라이언트 연결됨:", socket.id);
    socket.on("message", (msg) => {
        console.log(`📩 받은 메시지: ${msg}`);
        io.emit("message", msg); // 모든 클라이언트에게 메시지 전달
    });
    // ✅ 새로운 유저 가입 이벤트
    socket.on("userJoined", (newUser) => {
        console.log("🔥 새로운 유저 가입됨:", newUser);
        io.emit("newUser", newUser); // 모든 클라이언트에게 새로운 유저 정보 전송
    });
    // ✅ 채팅 메시지 수신 & 브로드캐스트
    socket.on("sendMessage", (message) => {
        console.log(`📩 새 메시지:`, message);
        io.emit("chatMessage", message); // 모든 클라이언트에게 메시지 전달
    });
    socket.on("disconnect", () => {
        console.log("❌ 클라이언트 연결 해제:", socket.id);
    });
});
// ✅ 환경변수에서 PORT 가져오기
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
    console.log(`🚀 Socket.io 서버 실행 중: ${process.env.NODE_ENV === "production" ? "배포 환경" : `http://localhost:${PORT}`}`);
});
