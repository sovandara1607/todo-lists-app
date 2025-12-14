import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  lists: defineTable({
    name: v.string(),
    emoji: v.string(),
    color: v.string(),
    createdBy: v.string(),
    isShared: v.boolean(),
    shareCode: v.union(v.string(), v.null()),
  })
    .index("by_createdBy", ["createdBy"])
    .index("by_shareCode", ["shareCode"]),

  todos: defineTable({
    listId: v.id("lists"),
    text: v.string(),
    completed: v.boolean(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    dueDate: v.union(v.number(), v.null()),
    userId: v.string(),
  })
    .index("by_listId", ["listId"])
    .index("by_userId", ["userId"]),
});

