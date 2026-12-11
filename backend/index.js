const express = require("express");
const fs = require('fs');
const app = express();
const api = express();
const port = 3000;


api.use(express.json());
api.use(express.urlencoded({ extended: true }));

//load rootes
for (const file of fs.readdirSync("./routes")) {
  if (file.endsWith(".js")) require(`./routes/${file}`)(api);
}

app.use(express.static(path.join(__dirname, 'public')));
app.use("/api", api)
app.listen(port, () => {
  console.log(`Serveur Web WeText en écoute sur le port ${port}`);
});
