import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase client for server-side operations
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Idempotently create storage buckets on startup
async function ensureBuckets() {
  const bucketName = 'make-78efa14d-media'; // Using a consistent prefix
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    if (!bucketExists) {
      console.log(`Creating bucket: ${bucketName}`);
      await supabase.storage.createBucket(bucketName, {
        public: false, // Private bucket
        fileSizeLimit: 52428800, // 50MB
        allowedMimeTypes: ['image/*', 'video/*']
      });
    }
  } catch (err) {
    console.error('Error ensuring buckets:', err);
  }
}

// Call bucket setup (non-blocking)
ensureBuckets();

// Health check endpoint
app.get("/make-server-78efa14d/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign Up Route
app.post("/make-server-78efa14d/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true // Automatically confirm email
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json(data);
  } catch (err) {
    console.error('Unexpected signup error:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// --- Messaging API ---

// Get conversations for a user
app.get("/make-server-78efa14d/conversations/:userId", async (c) => {
  try {
    const { userId } = c.req.param();
    const convs = await kv.getByPrefix(`conv:${userId}:`);
    return c.json(convs || []);
  } catch (err) {
    console.error('Error fetching conversations:', err);
    return c.json([], 500);
  }
});

// Get messages for a conversation
app.get("/make-server-78efa14d/messages/:conversationId", async (c) => {
  try {
    const { conversationId } = c.req.param();
    const msgs = await kv.getByPrefix(`msg:${conversationId}:`);
    // Sort by timestamp/id (assuming ID is timestamp based or text timestamp is sortable? Message.timestamp is formatted string '10:30 AM', not good for sorting. Message.id is Date.now().toString(), good for sorting)
    const sortedMsgs = (msgs || []).sort((a, b) => {
      return (a.id || "").localeCompare(b.id || "");
    });
    return c.json(sortedMsgs);
  } catch (err) {
    console.error('Error fetching messages:', err);
    return c.json([], 500);
  }
});

// Send a message
app.post("/make-server-78efa14d/message", async (c) => {
  try {
    const { conversationId, message, senderConv, receiverConv, receiverId } = await c.req.json();
    
    // 1. Save Message
    if (message && conversationId) {
      await kv.set(`msg:${conversationId}:${message.id}`, message);
    }
    
    // 2. Update Conversation for Sender
    if (senderConv && message.senderId) {
       await kv.set(`conv:${message.senderId}:${conversationId}`, senderConv);
    }
    
    // 3. Update Conversation for Receiver
    if (receiverConv && receiverId) {
       await kv.set(`conv:${receiverId}:${conversationId}`, receiverConv);
    }

    return c.json({ success: true });
  } catch (err) {
    console.error('Error sending message:', err);
    return c.json({ error: 'Failed to send message' }, 500);
  }
});

Deno.serve(app.fetch);
