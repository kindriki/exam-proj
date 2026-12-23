import express from "express";
import { join } from "node:path";

const app = express();
const port = Number(process.env.PORT || 3000);
app.use(express.static(join(import.meta.dirname, "public")));
app.listen(port, "0.0.0.0", () => console.log(`http://localhost:${port}`));