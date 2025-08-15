"use client";

/**
 * Fetcher function for SWR
 */
export const fetcher = async (url: string) => {
  const res = await fetch(url);

  if (!res.ok) {
    const error = new Error("An error occurred while fetching the data.");
    throw error;
  }

  return res.json();
};

/**
 * Formats a user-friendly timestamp
 */
export const formatTimestamp = (timestamp: Date | string) => {
  const date = typeof timestamp === "string" ? new Date(timestamp) : timestamp;
  return date.toLocaleString();
};

/**
 * Generates a unique ID
 */
export const generateId = () => {
  return Math.random().toString(36).substring(2, 15);
};

/**
 * Validates if a chat message is empty
 */
export const isEmptyMessage = (message: string) => {
  return message.trim().length === 0;
};

/**
 * Truncates text to a maximum length
 */
export const truncateText = (text: string, maxLength: number = 100) => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};
