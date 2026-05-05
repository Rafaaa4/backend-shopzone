import bcrypt from 'bcrypt';
import { createUser, findUserByEmail, findUserById, updateUserProfile } from '../database.js';


export const signup = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password and create user
    const hashpassword = await bcrypt.hash(password, 10);
    const user = await createUser(email, hashpassword);
    
    res.status(201).json({ 
      message: "User created successfully",
      user: { id: user.id, email: user.email }
    });
    
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: "Server error" });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find user by email
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }
    
    res.status(200).json({ 
      message: "Login successful", 
      email: user.email,
      userId: user.id,
      name: user.name,
      phone: user.phone,
      address: user.address,
      role: user.role
    });   
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: "Server error" });
  }
}


export const updateProfile = async (req, res) => {
  try {
    const { userId, name, phone, address } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await updateUserProfile(userId, name, phone, address);
    res.status(200).json({ message: "Profile updated successfully", user });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: "Server error" });
  }
}


export const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await findUserById(parseInt(userId));
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: "Server error" });
  }
}
