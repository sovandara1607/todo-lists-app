import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all lists for a user
export const getUserLists = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    // Get lists created by the user
    const ownedLists = await ctx.db
      .query("lists")
      .withIndex("by_createdBy", (q) => q.eq("createdBy", args.userId))
      .collect();

    // Get lists the user has joined (via todos)
    const joinedTodos = await ctx.db
      .query("todos")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const joinedListIds = new Set(
      joinedTodos.map((todo) => todo.listId)
    );

    const joinedLists = (
      await Promise.all(
        Array.from(joinedListIds).map(async (listId) => {
          const list = await ctx.db.get(listId);
          return list;
        })
      )
    ).filter((l): l is NonNullable<typeof l> => l !== null);

    // Combine and deduplicate (exclude owned lists from joined lists)
    const ownedListIds = new Set(ownedLists.map((l) => l._id));
    const uniqueJoinedLists = joinedLists.filter((l) => !ownedListIds.has(l._id));

    const allListIds = new Set([
      ...ownedLists.map((l) => l._id),
      ...uniqueJoinedLists.map((l) => l._id),
    ]);

    // Get counts for each list
    const listsWithCounts = await Promise.all(
      Array.from(allListIds).map(async (listId) => {
        const list = await ctx.db.get(listId);
        if (!list) return null;

        const todos = await ctx.db
          .query("todos")
          .withIndex("by_listId", (q) => q.eq("listId", listId))
          .collect();

        const todoCount = todos.length;
        const completedCount = todos.filter((t) => t.completed).length;
        const isOwner = list.createdBy === args.userId;

        return {
          ...list,
          isOwner,
          todoCount,
          completedCount,
        };
      })
    );

    return listsWithCounts.filter((l): l is NonNullable<typeof l> => l !== null);
  },
});

// Get a single list
export const getList = query({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.listId);
  },
});

// Get collaborators for a list
export const getCollaborators = query({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_listId", (q) => q.eq("listId", args.listId))
      .collect();

    const userIds = new Set(todos.map((todo) => todo.userId));
    const list = await ctx.db.get(args.listId);
    if (list) {
      userIds.add(list.createdBy);
    }

    // Return unique user IDs (excluding the owner)
    return Array.from(userIds).filter((userId) => userId !== list?.createdBy);
  },
});

// Create a new list
export const createList = mutation({
  args: {
    name: v.string(),
    emoji: v.string(),
    color: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const listId = await ctx.db.insert("lists", {
      name: args.name,
      emoji: args.emoji,
      color: args.color,
      createdBy: args.userId,
      isShared: false,
      shareCode: null,
    });
    return listId;
  },
});

// Join a list by share code
export const joinList = mutation({
  args: {
    shareCode: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const list = await ctx.db
      .query("lists")
      .withIndex("by_shareCode", (q) => q.eq("shareCode", args.shareCode))
      .first();

    if (!list || !list.isShared) {
      return null;
    }

    // User is now part of the list (they can create todos)
    // No need to store membership separately since todos track userId
    return list._id;
  },
});

// Enable sharing for a list
export const enableSharing = mutation({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    const list = await ctx.db.get(args.listId);
    if (!list) {
      throw new Error("List not found");
    }

    // Generate a unique 6-character share code
    let shareCode: string;
    let isUnique = false;
    let attempts = 0;
    
    while (!isUnique && attempts < 10) {
      shareCode = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();
      
      // Check if this code is already in use
      const existing = await ctx.db
        .query("lists")
        .withIndex("by_shareCode", (q) => q.eq("shareCode", shareCode))
        .first();
      
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      throw new Error("Failed to generate unique share code");
    }

    await ctx.db.patch(args.listId, {
      isShared: true,
      shareCode: shareCode!,
    });
  },
});

// Disable sharing for a list
export const disableSharing = mutation({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    const list = await ctx.db.get(args.listId);
    if (!list) {
      throw new Error("List not found");
    }

    await ctx.db.patch(args.listId, {
      isShared: false,
      shareCode: null,
    });
  },
});

// Delete a list
export const deleteList = mutation({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    // Delete all todos in the list first
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_listId", (q) => q.eq("listId", args.listId))
      .collect();

    for (const todo of todos) {
      await ctx.db.delete(todo._id);
    }

    // Delete the list
    await ctx.db.delete(args.listId);
  },
});

