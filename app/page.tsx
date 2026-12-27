
"use client";

import { useMemo, useState } from "react";
import restaurants from "@/data/restaurants.json";
import dishes from "@/data/dishes.json";

type Food = {
  id: string;
  name: string;
  restaurant: string;
  restaurantId: string;
  price: number;
  category: string;
  emoji: string;
  time: number;
  city: string;
  rating: number;
  vegType: string;
  jainFriendly: boolean;
  allergens: string[];
};

const restaurantMap = new Map(
  restaurants.map((restaurant) => [restaurant.id, restaurant])
);

const foods: Food[] = dishes.flatMap((dish) => {
  const restaurant = restaurantMap.get(dish.restaurant_id);

  if (!restaurant) return [];

  const cuisine = restaurant.cuisine || "Other";

  const emoji =
    cuisine.toLowerCase().includes("chinese") ? "🍜" :
    cuisine.toLowerCase().includes("south") ? "🥞" :
    cuisine.toLowerCase().includes("biryani") ? "🍚" :
    cuisine.toLowerCase().includes("pizza") ? "🍕" : "🍛";

  return [{
    id: dish.id,
    name: dish.name,
    restaurant: restaurant.name,
    restaurantId: restaurant.id,
    price: dish.price,
    category: cuisine,
    emoji,
    time: dish.prep_minutes,
    city: restaurant.city,
    rating: dish.rating,
    vegType: dish.veg_type,
    jainFriendly: dish.jain_friendly,
    allergens: dish.allergens || [],
  }];
});

const categories = [
  "All",
  ...Array.from(new Set(foods.map((food) => food.category))),
];

const navItems = [
  { id: "Home", icon: "🏠" },
  { id: "Restaurants", icon: "🍽️" },
  { id: "Explore Menu", icon: "📖" },
  { id: "My Cart", icon: "🛒" },
  { id: "My Orders", icon: "📦" },
  { id: "Offers", icon: "🎁" },
  { id: "My Profile", icon: "👤" },
  { id: "Settings", icon: "⚙️" },
];

export default function Home() {
  const [activePage, setActivePage] = useState("Home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([
    { from: "genie", text: "Hi! I'm Genie ✨ Tell me what you are craving. I will help you explore food!" },
  ]);
  const [diet, setDiet] = useState("Vegetarian");
  const [city, setCity] = useState("Bengaluru");
  const [budget, setBudget] = useState("500");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [orders, setOrders] = useState<string[]>([]);

  
const visibleFoods = useMemo(
  () =>
    foods.filter((food) => {
      const matchesSearch = `${food.name} ${food.restaurant}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || food.category === category;

      const matchesCity =
        food.city.toLowerCase() === city.toLowerCase();

      const matchesDiet =
        diet === "Vegetarian"
          ? food.vegType === "veg"
          : diet === "Non-Vegetarian"
          ? food.vegType === "nonveg"
          : diet === "Eggetarian"
          ? food.vegType === "egg" || food.vegType === "veg"
          : food.jainFriendly;

      const matchesAllergens = !food.allergens.some((allergen) =>
        allergens.includes(allergen)
      );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCity &&
        matchesDiet &&
        matchesAllergens
      );
    }),
  [search, category, city, diet, allergens]
);


  const cartItems = foods.filter((food) => cart[food.id]);
  const total = cartItems.reduce(
    (sum, food) => sum + food.price * cart[food.id],
    0
  );
  const itemCount = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0
  );

  function updateCart(id: string, change: number) {
    setCart((current) => {
      const next = { ...current };
      next[id] = Math.max(0, (next[id] || 0) + change);
      if (next[id] === 0) delete next[id];
      return next;
    });
  }

  
async function sendMessage() {
  const userMessage = message.trim();

  if (!userMessage) return;

  setChat((current) => [
    ...current,
    { from: "you", text: userMessage },
  ]);

  setMessage("");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        city,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Chat request failed");
    }

    let genieReply = data.reply;

    if (data.restaurants?.length > 0) {
      genieReply += "\n\nRestaurants:\n";
      genieReply += data.restaurants
        .map((restaurant: { name: string; cuisine: string }) =>
          `🍽️ ${restaurant.name} — ${restaurant.cuisine}`
        )
        .join("\n");
    }

    setChat((current) => [
      ...current,
      { from: "genie", text: genieReply },
    ]);
  } catch {
    setChat((current) => [
      ...current,
      {
        from: "genie",
        text: "Sorry! I couldn't connect right now. Please try again.",
      },
    ]);
  }
}


  
async function placeDemoOrder() {
  if (cartItems.length === 0) return;

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: "guest",
        items: cartItems.map((food) => ({
          id: food.id,
          name: food.name,
          price: food.price,
          quantity: cart[food.id],
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Order failed");
    }

    setOrders((current) => [data.order.id, ...current]);
    setCart({});
    setActivePage("My Orders");

    alert("Your order has been placed successfully!");
  } catch (error) {
    alert(
      error instanceof Error ? error.message : "Unable to place order"
    );
  }
}


  function foodCard(food: Food) {
    return (
      <article
        key={food.id}
        className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[#e8f5e9] to-[#fff0d9] text-7xl">
          {food.emoji}
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-extrabold">{food.name}</h3>
            <span
  className={`rounded-lg px-2 py-1 text-xs font-bold ${
    food.vegType === "veg"
      ? "bg-green-50 text-green-700"
      : food.vegType === "nonveg"
      ? "bg-red-50 text-red-700"
      : "bg-yellow-50 text-yellow-700"
  }`}
>
  {food.vegType === "veg"
    ? "VEG"
    : food.vegType === "nonveg"
    ? "NON-VEG"
    : "EGG"}
</span>
          </div>
          <p className="mt-1 text-sm text-gray-500">{food.restaurant}</p>
          <p className="mt-3 text-xs text-gray-500">
           {food.rating} &nbsp; · &nbsp; ◷ {food.time} min  
          </p>
          <div className="mt-5 flex items-center justify-between">
            <span className="text-lg font-black">₹{food.price}</span>
            {cart[food.id] ? (
              <div className="flex items-center gap-3 rounded-full bg-[#e7f5e9] px-3 py-1.5 font-bold text-[#21833e]">
                <button onClick={() => updateCart(food.id, -1)}>−</button>
                {cart[food.id]}
                <button onClick={() => updateCart(food.id, 1)}>+</button>
              </div>
            ) : (
              <button
                onClick={() => updateCart(food.id, 1)}
                className="rounded-full bg-[#21833e] px-5 py-2 text-sm font-bold text-white hover:bg-[#176b32]"
              >
                Add +
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  function heading(title: string, subtitle: string) {
    return (
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-[#27964b]">
          TWIGGY GENIE
        </p>
        <h2 className="mt-1 text-3xl font-black">{title}</h2>
        <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
      </div>
    );
  }

  function exploreSection() {
    return (
      <>
        {heading("Explore delicious food", "Find your next favourite meal.")}
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3">
          <span>🔎</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes or restaurants..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                category === item
                  ? "bg-[#21833e] text-white"
                  : "border border-gray-200 bg-white text-gray-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleFoods.map((food) => foodCard(food))}
        </div>
        {visibleFoods.length === 0 && (
          <p className="py-12 text-center text-gray-500">
            No dishes found. Try another search.
          </p>
        )}
      </>
    );
  }

  function cartSection() {
    return (
      <>
        {heading("My Cart", "Review your selected food items.")}
        {cartItems.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center">
            <div className="text-6xl">🛍️</div>
            <h3 className="mt-4 text-xl font-bold">Your cart is empty</h3>
            <p className="mt-2 text-sm text-gray-500">
              Explore our menu and add something delicious!
            </p>
            <button
              onClick={() => setActivePage("Explore Menu")}
              className="mt-5 rounded-full bg-[#21833e] px-6 py-3 font-bold text-white"
            >
              Explore Menu
            </button>
          </div>
        ) : (
          <div className="rounded-3xl border bg-white p-6">
            {cartItems.map((food) => (
              <div
                key={food.id}
                className="flex items-center justify-between gap-3 border-b py-4"
              >
                <div>
                  <p className="font-bold">{food.emoji} {food.name}</p>
                  <p className="text-sm text-gray-500">
                    ₹{food.price} each
                  </p>
                </div>
                <div className="flex items-center gap-3 font-bold">
                  <button onClick={() => updateCart(food.id, -1)}>−</button>
                  {cart[food.id]}
                  <button onClick={() => updateCart(food.id, 1)}>+</button>
                </div>
              </div>
            ))}
            <div className="mt-5 flex justify-between text-xl font-black">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
            <button
              onClick={placeDemoOrder}
              className="mt-6 w-full rounded-full bg-[#21833e] py-3 font-bold text-white hover:bg-[#176b32]"
            >
              Place Demo Order
            </button>
            <p className="mt-3 text-center text-xs text-gray-400">
              Demo only. Real checkout will be connected to the backend.
            </p>
          </div>
        )}
      </>
    );
  }

  function profileSection() {
    return (
      <>
        {heading("My Profile", "Manage your food preferences and details.")}
        <div className="max-w-2xl space-y-5 rounded-3xl bg-white p-6">
          <div>
            <label className="mb-2 block text-sm font-bold">Your city</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border p-3 outline-none focus:border-green-600"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-bold">Food preference</label>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="w-full rounded-xl border bg-white p-3"
            >
              <option>Vegetarian</option>
              <option>Non-Vegetarian</option>
              <option>Eggetarian</option>
              <option>Jain</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-bold">Food budget (₹)</label>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-xl border p-3"
            />
          </div>
                <div>
            <label className="mb-3 block text-sm font-bold">
              Food Allergies
            </label>

            <div className="grid grid-cols-2 gap-3">
              {["dairy", "peanut", "tree_nut", "gluten", "soy", "egg"].map(
                (allergen) => (
                  <label
                    key={allergen}
                    className="flex items-center gap-2 rounded-xl border p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={allergens.includes(allergen)}
                      onChange={(e) =>
                        setAllergens((current) =>
                          e.target.checked
                            ? [...current, allergen]
                            : current.filter((item) => item !== allergen)
                        )
                      }
                    />
                    <span>
                      {allergen.replace("_", " ").toUpperCase()}
                    </span>
                  </label>
                )
              )}
            </div>
          </div>
          <p className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
            Your preferences are currently stored in this page only. Account
            and backend saving will be added next.
          </p>
        </div>
      </>
    );
  }

  function ordersSection() {
    return (
      <>
        {heading("My Orders", "Keep track of your food orders.")}
        {orders.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center">
            <div className="text-6xl">📦</div>
            <h3 className="mt-4 font-bold">No orders yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order} className="rounded-2xl bg-white p-5">
                <p className="font-bold">Order #{order}</p>
                <p className="mt-2 text-sm text-amber-700">
                  Demo order · Status: Placed
                </p>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }

  function genieSection() {
    return (
      <>
        {heading("Ask Genie ✨", "Your personal food companion.")}
        <div className="max-w-3xl rounded-3xl border border-green-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-2xl">
              ✨
            </div>
            <div>
              <h3 className="font-black">Genie Assistant</h3>
             <p className="text-xs text-gray-500">Connected to Twiggy Food API</p>
            </div>
            <span className="ml-auto rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
              Demo
            </span>
          </div>
          <div className="max-h-80 space-y-3 overflow-y-auto rounded-2xl bg-[#f7f9f6] p-4">
            {chat.map((entry, index) => (
              <div
                key={index}
                className={`flex ${entry.from === "you" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    entry.from === "you"
                      ? "bg-[#21833e] text-white"
                      : "bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {entry.text}
                </p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Try: spicy veg food under ₹300..."
              className="min-w-0 flex-1 rounded-full border px-5 py-3 text-sm outline-none focus:border-green-600"
            />
            <button className="rounded-full bg-[#21833e] px-5 font-bold text-white">
              Send
            </button>
          </form>
        </div>
      </>
    );
  }

  function mainContent() {
    switch (activePage) {
      case "Home":
        return (
          <>
            <div className="relative mb-9 overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#143e2b] to-[#176c49] p-8 text-white sm:p-12">
              <div className="relative z-10 max-w-xl">
                <p className="text-xs font-bold uppercase tracking-widest text-green-200">
                  YOUR AI FOOD COMPANION
                </p>
                <h2 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
                  Cravings? <span className="text-[#a8e6ad]">Genie</span> has you.
                </h2>
                <p className="mt-4 text-sm leading-6 text-white/75">
                  Discover delicious food, explore restaurants and find your
                  next favourite meal.
                </p>
                <button
                  onClick={() => setActivePage("Ask Genie")}
                  className="mt-7 rounded-full bg-[#a8e6ad] px-6 py-3 text-sm font-extrabold text-[#173e2b]"
                >
                  Chat with Genie ✨
                </button>
              </div>
              <div className="absolute -right-5 -top-5 text-[150px] opacity-20">
                🥗
              </div>
            </div>
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                ["🍽️", foods.length.toLocaleString("en-IN"), "Available dishes"],
["🏪", restaurants.length.toString(), "Restaurants"],
                ["✨", "AI", "Food companion"],
              ].map((item) => (
                <div key={item[1]} className="rounded-2xl border bg-white p-5">
                  <p className="text-2xl">{item[0]}</p>
                  <p className="mt-2 text-2xl font-black">{item[1]}</p>
                  <p className="text-sm text-gray-500">{item[2]}</p>
                </div>
              ))}
            </div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black">Popular dishes</h2>
              <button
                onClick={() => setActivePage("Explore Menu")}
                className="text-sm font-bold text-green-700"
              >
                View all →
              </button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {foods.slice(0, 3).map((food) => foodCard(food))}
            </div>
          </>
        );
      case "Restaurants":
        return (
          <>
            {heading("Restaurants", "Discover restaurants from our sample menu.")}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from(new Set(foods.map((food) => food.restaurant))).map(
                (restaurant, index) => {
                  const restaurantFoods = foods.filter(
                    (food) => food.restaurant === restaurant
                  );
                  return (
                    <button
                      key={restaurant}
                      onClick={() => {
                        setSearch(restaurant);
                        setCategory("All");
                        setActivePage("Explore Menu");
                      }}
                      className="rounded-3xl border bg-white p-6 text-left transition hover:shadow-lg"
                    >
                      <div className="text-5xl">
                        {["🍛", "🍜", "🥞", "🍚", "🍕"][index]}
                      </div>
                      <h3 className="mt-4 text-lg font-black">{restaurant}</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {restaurantFoods.length} sample dishes
                      </p>
                      <p className="mt-3 text-sm font-bold text-green-700">
                        Explore menu →
                      </p>
                    </button>
                  );
                }
              )}
            </div>
          </>
        );
      case "Explore Menu":
        return exploreSection();
      case "My Cart":
        return cartSection();
      case "My Orders":
        return ordersSection();
      case "Offers":
        return (
          <>
            {heading("Offers & Rewards", "Special deals for your next meal.")}
            <div className="grid gap-5 sm:grid-cols-2">
              {[
                ["🎉", "Welcome Offer", "Explore our menu and discover something delicious."],
                ["🥗", "Healthy Choice", "Find meals that match your food preferences."],
                ["✨", "Genie Picks", "Ask Genie for suggestions from the sample menu."],
              ].map((offer) => (
                <div key={offer[1]} className="rounded-3xl bg-white p-7 shadow-sm">
                  <p className="text-4xl">{offer[0]}</p>
                  <h3 className="mt-4 text-xl font-black">{offer[1]}</h3>
                  <p className="mt-2 text-sm text-gray-500">{offer[2]}</p>
                </div>
              ))}
            </div>
          </>
        );
      case "My Profile":
        return profileSection();
      case "Settings":
        return (
          <>
            {heading("Settings", "Manage your food and app preferences.")}
            <div className="max-w-2xl rounded-3xl bg-white p-6">
              <h3 className="font-bold">Food preferences</h3>
              <p className="mt-2 text-sm text-gray-500">
                Your current diet preference: {diet}
              </p>
              <button
                onClick={() => setActivePage("My Profile")}
                className="mt-4 rounded-full bg-green-700 px-5 py-3 text-sm font-bold text-white"
              >
                Edit preferences
              </button>
              <div className="mt-6 border-t pt-5">
                <h3 className="font-bold">Delivery city</h3>
                <p className="mt-2 text-sm text-gray-500">{city}</p>
              </div>
            </div>
          </>
        );
      case "Ask Genie":
        return genieSection();
      default:
        return exploreSection();
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#20251f]">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white px-5 py-7 lg:flex lg:flex-col">
          <div className="mb-10 flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e7f5e9] text-2xl">
              🌿
            </div>
            <div>
              <h1 className="text-2xl font-black">
                twiggy<span className="text-green-600">.</span>
              </h1>
              <p className="text-xs text-gray-500">Good food. Good mood.</p>
            </div>
          </div>
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
            MENU
          </p>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activePage === item.id
                    ? "bg-[#e7f5e9] text-[#21833e]"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.id}
                {item.id === "My Cart" && itemCount > 0 && (
                  <span className="ml-auto rounded-full bg-green-700 px-2 py-0.5 text-xs text-white">
                    {itemCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl bg-[#f1f8f1] p-4">
            <p className="font-bold text-green-800">✨ Need help?</p>
            <p className="mt-1 text-xs leading-5 text-gray-600">
              Ask Genie to help you explore food.
            </p>
            <button
              onClick={() => setActivePage("Ask Genie")}
              className="mt-3 text-sm font-bold text-green-700"
            >
              Chat now →
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 px-5 py-4 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">Welcome to Twiggy Genie</p>
                <h2 className="text-lg font-black">{activePage}</h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-600 sm:block">
                  📍 {city}
                </div>
                <button
                  onClick={() => setActivePage("My Cart")}
                  className="rounded-full bg-[#e7f5e9] px-4 py-2 text-sm font-bold text-green-800"
                >
                  🛒 {itemCount} items
                </button>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${
                    activePage === item.id
                      ? "bg-green-700 text-white"
                      : "border bg-white text-gray-600"
                  }`}
                >
                  {item.icon} {item.id}
                </button>
              ))}
              <button
                onClick={() => setActivePage("Ask Genie")}
                className="whitespace-nowrap rounded-full border bg-white px-4 py-2 text-sm font-bold"
              >
                ✨ Ask Genie
              </button>
            </div>

            {mainContent()}
          </div>

          <footer className="border-t bg-white px-5 py-5 text-center text-xs text-gray-400">
            Twiggy Genie · AI-powered food discovery · Development demo
          </footer>
        </div>
      </div>
    </main>
  );
}
