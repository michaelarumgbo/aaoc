export const socketHandlers = (io) => {
  io.on("connection", (socket) => {
    console.log(socket.id, "connected");

    socket.on("greet", ({ name }) => {
      console.log("Jello", name);
    });
  });
};
