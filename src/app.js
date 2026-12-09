require('dotenv').config();
const http = require("http");
const path = require("path");
const fs = require("fs");
const express = require("express");
const connectDB=require("./config/database.js");
const app = express();
app.set("trust proxy", 1);
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter=require("./routes/user");
const chatRouter = require("./routes/chat");
const initializeSocket = require("./utils/socket");
const cookieParser=require("cookie-parser");
const cors=require("cors")

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.RENDER_EXTERNAL_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

const corsOrigin = (origin, callback) => {
  if (
    !origin ||
    allowedOrigins.includes(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ||
    /^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(origin)
  ) {
    return callback(null, true);
  }
  return callback(new Error("Not allowed by CORS"));
};

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
const {userAuth}=require("./middlewares/auth.js");
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "pairup-api" });
});

app.use("/",authRouter);
app.use("/",profileRouter);
app.use("/",requestRouter);
app.use("/", userRouter);
app.use("/", chatRouter);

const clientDistPath = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

const server = http.createServer(app);
initializeSocket(server, corsOrigin);

const PORT = process.env.PORT || 7777;
connectDB().then(()=>{
    console.log("database connected succesfully...");
    server.listen(PORT, () => {
  console.log(`Server is successfully listening on port ${PORT}...`);
});

}).catch((err)=>{
   console.error("Database connection failed:", err); 
}); 




