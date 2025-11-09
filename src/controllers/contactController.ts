import { Request, Response } from "express";
import pool from "../models/db";

export const fetchAllContacts = async (req: Request, res: Response) => {
  let userId = null;
  if (req.user) {
    userId = req.user.id;
  }

  try {
    const result = await pool.query(
      `SELECT 
        u.id AS contact_id,
        u.username,
        u.email,
        u.profile_img
      FROM contacts c 
      JOIN users u ON u.id = c.contact_id
      WHERE c.user_id = $1
      ORDER BY u.username ASC`,
      [userId]
    );
    return res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch contacts", message: error });
  }
};

// export const searchContacts = async (req: Request, res: Response) => {
//   let userId = null;
//   if (req.user) {
//     userId = req.user.id;
//   }

//   const { query } = req.query;

//   try {
//     const result = await pool.query(
//       `SELECT 
//         id,
//         username,
//         email
//       FROM users
//       WHERE id != $1 
//         AND (username ILIKE $2 OR email ILIKE $2)
//       ORDER BY username ASC`,
//       [userId, `%${query}%`]
//     );
//     res.json(result.rows);
//   } catch (error) {
//     res.status(500).json({ error: "Failed to search contacts", message: error });
//   }
// };

export const addContact = async (req: Request, res: Response) :Promise<any> => {
  let userId = null;
  if (req.user) {
    userId = req.user.id;
  }

  const { contactEmail } = req.body;

  try {
    // Check if contact already exists
    const existingContact = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [contactEmail]
    );

    if (existingContact.rowCount === 0) {
      return res.status(400).json({ error: "Contact not Found" });
    }

    const contactId = existingContact.rows[0].id;

    if (userId === contactId) {
      return res.status(400).json({ error: "Cannot add yourself as a contact" });
    }

    // Add the contact
    await pool.query(
      `INSERT INTO contacts (user_id, contact_id) VALUES ($1, $2)
      ON CONFLICT DO NOTHING `,
      [userId, contactId]
    );

    return res.status(201).json({ message: "Contact added successfully" });
  } catch (error) {
    return   res.status(500).json({ error: "Failed to add contact", message: error });
  }
};

// export const deleteContact = async (req: Request, res: Response) => {
//   let userId = null;
//   if (req.user) {
//     userId = req.user.id;
//   }

//   const { contactEmail } = req.params;

//   try {
//     const result = await pool.query(
//       `DELETE FROM contacts WHERE user_id = $1 AND contact_id = $2 RETURNING *`,
//       [userId, contactEmail]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: "Contact not found" });
//     }

//     res.json({ message: "Contact deleted successfully" });
//   } catch (error) {
//     res.status(500).json({ error: "Failed to delete contact", message: error });
//   }
// };

export const recentContacts = async (req: Request, res: Response) => {
  try {
    // 🧠 1️⃣ Get logged-in user's ID
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // 🧠 2️⃣ Query recent contacts based on recent conversations
    const result = await pool.query(
      `
      SELECT u.id AS contact_id , u.username , u.email , u.profile_img
      FROM contacts c
      JOIN users ON u.id = c.contact_id
      WHERE c.user_id = $1
      ORDER BY c.created_at DESC
      LIMIT 8
      `,
      [userId]
    );

    // 🧠 3️⃣ Return list of recent contacts
    res.status(200).json(result.rows);
  } catch (e) {
    console.error("❌ Error fetching recent contacts:", e);
    res.status(500).json({ error: "Failed to fetch recent contacts", e });
  }
};

