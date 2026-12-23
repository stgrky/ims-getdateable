export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  message: string;
  joinList: boolean;
}

const LIMITS = { name: 120, email: 200, phone: 40, message: 5000 };

export function parseContact(raw: unknown): ContactMessage | string {
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const read = (key: keyof typeof LIMITS) =>
    typeof data[key] === "string" ? (data[key] as string).trim().slice(0, LIMITS[key]) : "";
  const name = read("name").replace(/[\r\n]+/g, " ");
  const email = read("email");
  const message = read("message");
  if (!name) return "Please add your name.";
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return "Please check your email address.";
  const joinList = data.joinList === true;
  if (!message && !joinList) return "Please add a message.";
  return { name, email, phone: read("phone"), message, joinList };
}

export function composeContact(m: ContactMessage) {
  return {
    subject: m.message ? `Website message from ${m.name}` : `Email list signup from ${m.name}`,
    text: [
      m.message,
      [
        `Name: ${m.name}`,
        `Email: ${m.email}`,
        m.phone && `Phone: ${m.phone}`,
        m.joinList && "Please add me to the email list.",
      ]
        .filter(Boolean)
        .join("\n"),
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}
