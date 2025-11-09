import { Request, Response } from "express";
import pool from "../models/db";
import { config } from "../config";

export const fetchAllConversationsByUserId = async (
  req: Request,
  res: Response
) => {
  let userId = null;
  if (req.user) {
    userId = req.user.id;
  }
  try {
    const result = await pool.query(
      `SELECT 
  c.id AS conversation_id,
  CASE 
    WHEN c.participant_one = $1 THEN u2.username
    ELSE u1.username
  END AS participant_name,
  CASE 
    WHEN c.participant_one = $1 THEN u2.profile_img
    ELSE u1.profile_img
  END AS participant_img,
  m.content AS last_message,
  m.created_at AS last_message_time
FROM conversations c
JOIN users u1 ON u1.id = c.participant_one
JOIN users u2 ON u2.id = c.participant_two
LEFT JOIN LATERAL (
  SELECT content, created_at
  FROM messages
  WHERE conversation_id = c.id
  ORDER BY created_at DESC
  LIMIT 1
) m ON true
WHERE $1 IN (c.participant_one, c.participant_two)
ORDER BY m.created_at DESC NULLS LAST;

`,
      [userId]
    );

    console.log(result.rows);
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch messages ", e });
  }
};

export const checkOrCreateConversation = async (
  req: Request,
  res: Response
) => {
  let userId = null;
  if (req.user) {
    userId = req.user.id;
  }

  const { contactId } = req.body;

  // Validate input
  if (!contactId) {
    return res.status(400).json({ error: "Participant ID is required" });
  }

  if (userId === contactId) {
    return res
      .status(400)
      .json({ error: "Cannot create conversation with yourself" });
  }

  try {
    // Check if participant exists
    const participantCheck = await pool.query(
      `SELECT id FROM users WHERE id = $1`,
      [contactId]
    );

    if (participantCheck.rowCount === 0) {
      return res.status(404).json({ error: "Participant not found" });
    }

    // Check if conversation already exists between these two users
    const existingConversation = await pool.query(
      `SELECT id FROM conversations 
       WHERE (participant_one = $1 AND participant_two = $2) 
          OR (participant_one = $2 AND participant_two = $1)
          LIMIT 1`,
      [userId, contactId]
    );

    let conversationId;
    let isNewConversation = false;

    if (
      existingConversation.rowCount! > 0 &&
      existingConversation.rowCount != null
    ) {
      return res.json({
        conversationId: existingConversation.rows[0].id,
      });
    } else {
      // Create new conversation
      isNewConversation = true;
      const newConversation = await pool.query(
        `INSERT INTO conversations (participant_one, participant_two) 
         VALUES ($1, $2) 
         RETURNING id`,
        [userId, contactId]
      );
      res.json({
        conversationId: existingConversation.rows[0].id,
      });
    }

    // Fetch complete conversation details with participant info
    // const conversationDetails = await pool.query(
    //   `SELECT
    //      c.id AS conversation_id,
    //      c.created_at,
    //      u1.id AS participant_one_id,
    //      u1.username AS participant_one_username,
    //      u1.email AS participant_one_email,
    //      u2.id AS participant_two_id,
    //      u2.username AS participant_two_username,
    //      u2.email AS participant_two_email,
    //      CASE
    //        WHEN c.participant_one = $1 THEN u2.username
    //        ELSE u1.username
    //      END AS other_participant_name
    //    FROM conversations c
    //    JOIN users u1 ON u1.id = c.participant_one
    //    JOIN users u2 ON u2.id = c.participant_two
    //    WHERE c.id = $2`,
    //   [userId, conversationId]
    // );

    // res.status(isNewConversation ? 201 : 200).json({
    //   conversation: conversationDetails.rows[0],
    //   isNew: isNewConversation,
    //   message: isNewConversation ? "Conversation created successfully" : "Conversation already exists"
    // });
  } catch (error) {
    console.error("Error in checkOrCreateConversation:", error);
    res.status(500).json({ error: "Failed to check or create conversation" });
  }
};

export const getDailyQuestion = async (req: Request, res: Response) => {
  const conversationId = req.params.id;
  try {
    const result = await pool.query(
      `
        SELECT content FROM messages
        WHERE conversation_id = $1 AND sender_id = $2
        ORDER BY created_at DESC
        LIMIT 1
        `,
      [conversationId, config.AI_BOT_ID]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "No daily questions found" });
    }
    res.json({
      question: result.rows[0].content,
    });
  } catch (error) {
    console.log("Error fetching daily question", error);
    res.status(500).json({ error: error });
  }
};
