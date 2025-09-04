export const categorizeLocal = (text) => {
  const lower = text.toLowerCase();

  // Shopping
  if (
    lower.includes("buy") || lower.includes("shop") || lower.includes("order") ||
    lower.includes("purchase") || lower.includes("gift") || lower.includes("sale")
  ) return "Shopping";

  // Work
  if (
    lower.includes("meeting") || lower.includes("project") || lower.includes("email") ||
    lower.includes("deadline") || lower.includes("presentation") || lower.includes("report")
  ) return "Work";

  // Health & Fitness
  if (
    lower.includes("gym") || lower.includes("doctor") || lower.includes("medicine") ||
    lower.includes("run") || lower.includes("yoga") || lower.includes("workout") ||
    lower.includes("exercise") || lower.includes("checkup")
  ) return "Health";

  // Learning / Education
  if (
    lower.includes("study") || lower.includes("learn") || lower.includes("course") ||
    lower.includes("practice") || lower.includes("read") || lower.includes("exam") ||
    lower.includes("homework") || lower.includes("assignment") || lower.includes("code")
  ) return "Learning";

  // Entertainment
  if (
    lower.includes("movie") || lower.includes("game") || lower.includes("music") ||
    lower.includes("concert") || lower.includes("netflix") || lower.includes("party")
  ) return "Entertainment";

  // Finance
  if (
    lower.includes("bill") || lower.includes("payment") || lower.includes("invoice") ||
    lower.includes("salary") || lower.includes("tax") || lower.includes("budget")
  ) return "Finance";

  // Travel
  if (
    lower.includes("trip") || lower.includes("travel") || lower.includes("flight") ||
    lower.includes("train") || lower.includes("hotel") || lower.includes("booking")
  ) return "Travel";

  // Household / Chores
  if (
    lower.includes("clean") || lower.includes("cook") || lower.includes("laundry") ||
    lower.includes("groceries") || lower.includes("repair") || lower.includes("garden")
  ) return "Household";

  // Social
  if (
    lower.includes("call") || lower.includes("meet") || lower.includes("message") ||
    lower.includes("invite") || lower.includes("visit") || lower.includes("birthday")
  ) return "Social";

  // Default
  return "Personal";
};


// Category to Color Map
export const categoryColors = {
  Shopping: "bg-pink-100 text-pink-800 border-pink-300",
  Work: "bg-blue-100 text-blue-800 border-blue-300",
  Health: "bg-green-100 text-green-800 border-green-300",
  Learning: "bg-yellow-100 text-yellow-800 border-yellow-300",
  Entertainment: "bg-purple-100 text-purple-800 border-purple-300",
  Finance: "bg-orange-100 text-orange-800 border-orange-300",
  Travel: "bg-teal-100 text-teal-800 border-teal-300",
  Household: "bg-gray-100 text-gray-800 border-gray-300",
  Social: "bg-red-100 text-red-800 border-red-300",
  Personal: "bg-indigo-100 text-indigo-800 border-indigo-300",
};
