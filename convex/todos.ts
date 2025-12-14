import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all todos for a list
export const getListTodos = query({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("todos")
      .withIndex("by_listId", (q) => q.eq("listId", args.listId))
      .collect();
  },
});

// Create a new todo
export const createTodo = mutation({
  args: {
    listId: v.id("lists"),
    text: v.string(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    dueDate: v.optional(v.number()),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const todoId = await ctx.db.insert("todos", {
      listId: args.listId,
      text: args.text,
      completed: false,
      priority: args.priority,
      dueDate: args.dueDate ?? null,
      userId: args.userId,
    });
    return todoId;
  },
});

// Toggle todo completion status
export const toggleTodo = mutation({
  args: { todoId: v.id("todos") },
  handler: async (ctx, args) => {
    const todo = await ctx.db.get(args.todoId);
    if (!todo) {
      throw new Error("Todo not found");
    }
    await ctx.db.patch(args.todoId, {
      completed: !todo.completed,
    });
  },
});

// Delete a todo
export const deleteTodo = mutation({
  args: { todoId: v.id("todos") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.todoId);
  },
});

// Clear all completed todos in a list
export const clearCompleted = mutation({
  args: { listId: v.id("lists") },
  handler: async (ctx, args) => {
    const completedTodos = await ctx.db
      .query("todos")
      .withIndex("by_listId", (q) => q.eq("listId", args.listId))
      .filter((q) => q.eq(q.field("completed"), true))
      .collect();
    
    for (const todo of completedTodos) {
      await ctx.db.delete(todo._id);
    }
  },
});

