import { Pool } from "pg";
import { config } from "../config";
// const pool = new Pool({
//   user: "postgre",
//   password: "pass123",
//   host: "localhost",
//   port: 5432,
//   database: "twikdb",
// });

const pool = new Pool(config.DB);

export default pool;
