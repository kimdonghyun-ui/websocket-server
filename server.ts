import { Server } from "socket.io";
import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

// ✅ 환경변수 로드
dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
	cors: {
		origin: process.env.ALLOWED_ORIGIN || "*", // ✅ 환경변수에서 설정 가능
		methods: ["GET", "POST"],
	},
	maxHttpBufferSize: 1e7, // ✅ 10MB까지 허용 (기본은 1MB = 1e6) 프로필이미지 때문에 base64코드로 변환해서 소켓으로 보내는경우가있는데 이때 소켓이 허용 못해줘서 재연결되는 상황이 생겨서 추가하게됨
});

app.use(cors());

const connectedSockets = new Set();
io.on("connection", (socket) => {
	if (connectedSockets.has(socket.id)) return;
	console.log("✅ 클라이언트 연결됨:", socket.id);
	connectedSockets.add(socket.id);
  
	// ✅ 친구 상태 업데이트 받기
	socket.on("updated-friends", (simplifiedUsers) => {
		console.log("📡 클라이언트로부터 받은 친구 데이터:", simplifiedUsers);

		// 모든 클라이언트에게 다시 전송
		io.emit("updated-friends", simplifiedUsers);
	});


	// ✅ 새로운 채팅방 생성 시 모든 클라이언트에게 알림
	socket.on("new-room", (newRoom) => {
		console.log("📡 새로운 방 생성:", newRoom);
		// io.emit("new-room", newRoom); // 모든 유저에게 전달

		// ✅ 나를 제외한 나머지 유저에게만 브로드캐스트
		socket.broadcast.emit("new-room", newRoom);
	  });

	// ✅ 기존 채팅방 업데이트 시 모든 클라이언트에게 알림
	socket.on("room-updated", (roomData) => {
		console.log("✏️ 채팅방 업데이트:", roomData);
		io.emit("room-updated", roomData);
	});




	// ✅ 새로운 메시지 추가 시 모든 클라이언트에게 알림
	socket.on("new-messages", (newMessages,roomId) => {
		console.log("📡 새로운 메시지 추가:", newMessages,roomId);
		// io.emit("new-messages", newMessages); // 모든 유저에게 전달
		
		// ✅ 나를 제외한 나머지 유저에게만 브로드캐스트
		socket.broadcast.emit("new-messages", newMessages,roomId);
	  });

	// ✅ 룸에 새로운 친구 추가 시 모든 클라이언트에게 알림
	socket.on("room-invite", (type, roomId,invitedId) => {
		console.log("📡 새로운 친구 추가:", type, roomId, invitedId);
		// io.emit("new-messages", newMessages); // 모든 유저에게 전달
		
		// ✅ 나를 제외한 나머지 유저에게만 브로드캐스트
		socket.broadcast.emit("room-invite", type, roomId, invitedId);
	  });
	

	socket.on("disconnect", () => {
		console.log("❌ 소켓 연결 해제:", socket.id);
		connectedSockets.delete(socket.id);
	});
});
  








// ✅ 브라우저에서 직접 접속 시 응답 추가
app.get("/", (req, res) => {
	res.send("🚀 WebSocket Server Running!");
});

// ✅ 환경변수에서 PORT 가져오기
const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
	console.log(`🚀 Socket.io 서버 실행 중: ${process.env.NODE_ENV === "production" ? "배포 환경" : `http://localhost:${PORT}`}`);
});



