import { connectToDB } from "@/lib/connectDB";
import { Wishlist } from "@/models/wishlist.model";
import { requireApiUser } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  try {
    await connectToDB();
    const { id } = await params;

    if (id !== auth.session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const wishlistItem = await Wishlist.find({ userId: id });
    return NextResponse.json(wishlistItem, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to fetch wishlist items" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  try {
    await connectToDB();

    const { id } = await params;

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid wishlist item ID" },
        { status: 400 }
      );
    }

    const deleteResult = await Wishlist.deleteOne({
      _id: id,
      userId: auth.session.user.id,
    });

    if (deleteResult.deletedCount === 0) {
      return NextResponse.json(
        { message: "Wishlist item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Wishlist item has been deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to delete wishlist item" },
      { status: 500 }
    );
  }
}
