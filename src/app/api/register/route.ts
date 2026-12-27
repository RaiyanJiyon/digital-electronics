import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDB } from "@/lib/connectDB";
import { User } from "@/models/user.model";
import { z } from "zod";

const registrationSchema = z.object({
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});

export const POST = async (request: NextRequest) => {
  try {
    const parsedBody = registrationSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json(
        { message: "Enter a valid name, email, and password of at least 8 characters." },
        { status: 400 }
      );
    }
    const newUser = parsedBody.data;

    await connectToDB();

    const existingUser = await User.findOne({ email: newUser.email });
    if (existingUser) {
      return new NextResponse(
        JSON.stringify({ message: "User already exists." }),
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(newUser.password, 12);

    const createdUser = await User.create({
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      password: hashedPassword,
      role: "user",
    });

    return NextResponse.json(
      {
        message: "User registered successfully.",
        userId: createdUser._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error during user registration:", error);

    return NextResponse.json(
      {
        message: "An error occurred while registering the user.",
      },
      { status: 500 }
    );
  }
};