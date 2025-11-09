import { Request, Response } from "express";
import bcrypt from "bcrypt";
import pool from "../models/db";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || "twiksecretkey";
const randomImages = [
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Ash',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Riley',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Sky',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Echo',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Morgan',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=River',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Quinn',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Jordan',
];

export const register = async (req: Request, res: Response) => {
  //1.get username , email and pasword
  //2.Insert that data into our db
  //3.return message , user
  const { username, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      "INSERT INTO users(username , email , password , profile_img) VALUES ($1,$2,$3 ,$4) RETURNING *",
      [username, email, hashedPassword , randomImages[Math.floor(Math.random()*randomImages.length)]]
    );
    const user = result.rows[0];
    res.status(201).json({ user });
  } catch (error) {
    res.status(201).json({ error: "Failed to register user" , message:error});
  }
};

export const login = async (req: Request, res: Response): Promise<any> => {
  //1.get email and pasword
  //2.verify email exists
  //3.compare the passwords -> 'invalid credentials'
  //4.return token
  const { email, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: "User not found" });
    
    const isMatch = await bcrypt.compare(password, user.password);
    console.log(isMatch);
    if (!isMatch) return res.status(400).json({ error: "Invalid Credentials" });

    const token = jwt.sign(
      {
        id: user.id,
      },
      JWT_SECRET,
      { expiresIn: "10h" }
    );

    let finalResult = {...user,token};

    res.json({ user:finalResult});
  } catch (error) {
    res.status(201).json({ error: "Failed to login user" });
  }
};
