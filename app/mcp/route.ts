
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { randomUUID } from "crypto";
import { verifyToken } from "@/lib/auth";
import restaurants from "@/data/restaurants.json";
import dishes from "@/data/dishes.json";

type CartItem = {
  dishId: string;
  quantity: number;
};

type Confirmation = {
  userId: string;
  items: CartItem[];
  total: number;
  expires: number;
};

type Order = {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: string;
};

const carts = new Map<string, CartItem[]>();
const confirmations = new Map<string, Confirmation>();
const orders = new Map<string, Order>();

async function handleMcp(request: Request) {
  const authenticatedUserId = await verifyToken(request);

  if (!authenticatedUserId) {
    return Response.json(
      { success: false, message: "Unauthorized. Valid Bearer token required." },
      { status: 401 }
    );
  }

  const userId = authenticatedUserId;

  const server = new McpServer({
    name: "twiggy-genie",
    version: "1.0.0",
  });

  server.registerTool(
    "search_restaurants",
    {
      description: "Search restaurants by city and cuisine",
      inputSchema: {
        city: z.string(),
        cuisine: z.string().optional(),
      },
    },
    async ({ city, cuisine }) => {
      const results = restaurants.filter((r) =>
        r.city.toLowerCase() === city.toLowerCase() &&
        (!cuisine ||
          r.cuisine.toLowerCase().includes(cuisine.toLowerCase()))
      );

      return {
        content: [{ type: "text", text: JSON.stringify(results) }],
      };
    }
  );

  server.registerTool(
    "get_menu",
    {
      description: "Get menu of a restaurant",
      inputSchema: { restaurant_id: z.string() },
    },
    async ({ restaurant_id }) => {
      const menu = dishes.filter(
        (d) => d.restaurant_id === restaurant_id
      );

      return {
        content: [{ type: "text", text: JSON.stringify(menu) }],
      };
    }
  );

  server.registerTool(
    "add_to_cart",
    {
      description: "Add a dish to the authenticated user's cart",
      inputSchema: {
        dish_id: z.string(),
        quantity: z.number().int().min(1).max(20),
      },
    },
    async ({ dish_id, quantity }) => {
      const dish = dishes.find((d) => d.id === dish_id);

      if (!dish) {
        return {
          content: [{ type: "text", text: "Dish not found" }],
          isError: true,
        };
      }

      const cart = carts.get(userId) || [];
      const existing = cart.find((item) => item.dishId === dish_id);

      if (existing) existing.quantity += quantity;
      else cart.push({ dishId: dish_id, quantity });

      carts.set(userId, cart);

      return {
        content: [{ type: "text", text: JSON.stringify(cart) }],
      };
    }
  );

  server.registerTool(
    "view_cart",
    {
      description: "View the authenticated user's cart",
      inputSchema: {},
    },
    async () => {
      const cart = carts.get(userId) || [];

      const items = cart.map((item) => ({
        ...item,
        dish: dishes.find((d) => d.id === item.dishId),
      }));

      return {
        content: [{ type: "text", text: JSON.stringify(items) }],
      };
    }
  );

  server.registerTool(
    "preview_order",
    {
      description: "Preview cart and generate a five-minute confirmation ID",
      inputSchema: {},
    },
    async () => {
      const cart = carts.get(userId) || [];

      if (cart.length === 0) {
        return {
          content: [{ type: "text", text: "Cart is empty" }],
          isError: true,
        };
      }

      const total = cart.reduce((sum, item) => {
        const dish = dishes.find((d) => d.id === item.dishId);
        return sum + (dish ? dish.price * item.quantity : 0);
      }, 0);

      if (total > 2000) {
        return {
          content: [{
            type: "text",
            text: "Order exceeds ₹2000. Please reduce the cart total.",
          }],
          isError: true,
        };
      }

      const confirmationId = randomUUID();

      confirmations.set(confirmationId, {
        userId,
        items: [...cart],
        total,
        expires: Date.now() + 5 * 60 * 1000,
      });

      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            confirmationId,
            items: cart,
            total,
            message: "Show this preview and wait for the user's explicit confirmation.",
          }),
        }],
      };
    }
  );

  server.registerTool(
    "place_order",
    {
      description: "Place an order using a valid confirmation ID",
      inputSchema: {
        confirmation_id: z.string(),
      },
    },
    async ({ confirmation_id }) => {
      const confirmation = confirmations.get(confirmation_id);

      if (
        !confirmation ||
        confirmation.userId !== userId ||
        confirmation.expires < Date.now()
      ) {
        return {
          content: [{
            type: "text",
            text: "Invalid, expired or unauthorized confirmation ID",
          }],
          isError: true,
        };
      }

      confirmations.delete(confirmation_id);

      const order: Order = {
        id: randomUUID(),
        userId,
        items: confirmation.items,
        total: confirmation.total,
        status: "PLACED",
      };

      orders.set(order.id, order);
      carts.set(userId, []);

      return {
        content: [{ type: "text", text: JSON.stringify(order) }],
      };
    }
  );

  server.registerTool(
    "track_order",
    {
      description: "Track an order belonging to the authenticated user",
      inputSchema: { order_id: z.string() },
    },
    async ({ order_id }) => {
      const order = orders.get(order_id);

      if (!order || order.userId !== userId) {
        return {
          content: [{ type: "text", text: "Order not found" }],
          isError: true,
        };
      }

      return {
        content: [{ type: "text", text: JSON.stringify(order) }],
      };
    }
  );

  server.registerTool(
    "cancel_order",
    {
      description: "Cancel an order before preparation starts",
      inputSchema: { order_id: z.string() },
    },
    async ({ order_id }) => {
      const order = orders.get(order_id);

      if (!order || order.userId !== userId) {
        return {
          content: [{ type: "text", text: "Order not found" }],
          isError: true,
        };
      }

      if (!["PLACED", "ACCEPTED"].includes(order.status)) {
        return {
          content: [{
            type: "text",
            text: "Order can no longer be cancelled",
          }],
          isError: true,
        };
      }

      order.status = "CANCELLED";

      return {
        content: [{ type: "text", text: JSON.stringify(order) }],
      };
    }
  );

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  await server.connect(transport);
  return transport.handleRequest(request);
}

export async function POST(request: Request) {
  return handleMcp(request);
}

export async function GET(request: Request) {
  return handleMcp(request);
}

export async function DELETE(request: Request) {
  return handleMcp(request);
}
