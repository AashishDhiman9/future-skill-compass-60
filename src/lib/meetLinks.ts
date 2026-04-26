const createMeetCodePart = (length: number) => {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
};

export const generateMeetLink = () => {
  const code = `${createMeetCodePart(3)}-${createMeetCodePart(4)}-${createMeetCodePart(3)}`;
  return `https://meet.google.com/${code}`;
};
