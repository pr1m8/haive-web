/**
 * Utility functions for interacting with the chat API
 */

/**
 * Fetch all votes for a chat thread
 */
export async function getChatVotes(chatId: string) {
  try {
    const response = await fetch(`/api/chat/vote?chatId=${chatId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch votes');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching votes:', error);
    return [];
  }
}

/**
 * Vote on a message (up or down)
 */
export async function voteOnMessage(
  chatId: string,
  messageId: string,
  type: 'up' | 'down'
) {
  try {
    const response = await fetch('/api/chat/vote', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chatId,
        messageId,
        type,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to vote on message');
    }

    return await response.json();
  } catch (error) {
    console.error('Error voting on message:', error);
    throw error;
  }
} 