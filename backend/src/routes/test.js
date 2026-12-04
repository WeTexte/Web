export default ((api) => {
  api.get("/api", (req, res) => {
    res.send("nice!");
  });
})
