import cron from "node-cron";
import pool from "../models/db";
import { generateDailyQuestion } from "../services/geminiService";
import { config } from "../config";

cron.schedule("0 9 * * *", async () => {
  try {
    console.log("call - cron");
    const conversations = await pool.query("SELECT id FROM conversations");
    for (const conversation of conversations.rows) {
      const question = await generateDailyQuestion();
      console.log("Inserting with BOT ID:", config.AI_BOT_ID);
      await pool.query(
        `
                INSERT INTO messages (conversation_id , sender_id , content)
                VALUES ($1 ,$2,$3)
                
                `,
        [conversation.id, config.AI_BOT_ID, question]
      );
      console.log(`Daily question sent for conversation ${conversation.id}`);
    }

  } catch (error) {
    console.log(`Error in daily question job :`, error);
  }
});
