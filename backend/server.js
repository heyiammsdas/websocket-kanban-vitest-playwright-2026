const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let tasks = [] ; // create in memory store 


io.on("connection", (socket) => {
  console.log("A user connected");

  socket.emit("sync:tasks" , tasks) ;

  // Create Task

  socket.on("task:create" , (task) => {
    tasks.push(task) ;
    io.emit("sync:tasks" , tasks) ;
  })

  // update tasks 
  socket.on("task:update" , (updateTask) => {

    tasks = tasks.map((task) => 
    task.id === updateTask.id ? updateTask : task 
    ) ;

    io.emit("sync:tasks" , tasks) ;

  }); 
 // change status
  socket.on("task:move", ({ id, status }) => {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, status } : task
    );
    io.emit("sync:tasks", tasks);
  });
 // delete tasks
  socket.on("task:delete" , (id) => {
  tasks = tasks.filter((task) => task.id !== task);
  io.emit("sync:tasks" , tasks) ;
  }) 

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(5000, () => console.log("Server running on port 5000"));
