// Messages page handler
document.addEventListener("DOMContentLoaded", () => {
  updateHeader(); // Render header first

  const messagesContainer = document.getElementById("messagesContainer");
  let allMessages = [];

  async function fetchMessages() {
    messagesContainer.innerHTML = "<p>Loading messages...</p>";
    try {
      const messagesQuery = firebaseFirestore
        .collection("contact_messages")
        .orderBy("timestamp", "desc");
      const messagesData = await getFirestoreCollection(messagesQuery);
      allMessages = messagesData;
      renderMessages();
    } catch (error) {
      console.error("Error fetching messages:", error);
      messagesContainer.innerHTML = `
        <div class="rounded-md bg-destructive/10 p-4 text-destructive" style="background-color: rgba(220,53,69,0.1); color: #dc3545; padding: 1rem; border-radius: 6px;">
          <p><strong>Error:</strong> Failed to load messages. Check console for details.</p>
        </div>
      `;
    }
  }

  function MessageCard({ message }) {
    const card = document.createElement("div");
    card.className = "card";

    const cardHeader = document.createElement("div");
    cardHeader.className = "card-header";

    const cardTitle = document.createElement("div");
    cardTitle.className = "card-title text-lg";
    cardTitle.textContent = message.subject;
    cardHeader.appendChild(cardTitle);

    const timestamp = message.timestamp
      ? new Date(
          message.timestamp.seconds * 1000 || message.timestamp,
        ).toLocaleDateString()
      : "Unknown date";
    const dateEl = document.createElement("p");
    dateEl.className = "text-sm text-muted-foreground";
    dateEl.textContent = `${timestamp}`;
    cardHeader.appendChild(dateEl);

    card.appendChild(cardHeader);

    const cardContent = document.createElement("div");
    cardContent.className = "card-content space-y-3";
    cardContent.innerHTML = `
      <div>
        <p class="text-sm font-semibold">From:</p>
        <p class="text-sm text-muted-foreground">${message.name}</p>
        <p class="text-sm text-muted-foreground">${message.email}</p>
      </div>
      <div>
        <p class="text-sm font-semibold">Message:</p>
        <p class="text-sm text-muted-foreground">${message.message}</p>
      </div>
      <div>
        <p class="text-sm font-semibold">Status:</p>
        <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold ${message.status === "new" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"}">${message.status}</span>
      </div>
    `;
    card.appendChild(cardContent);

    const cardFooter = document.createElement("div");
    cardFooter.className = "card-footer";
    const buttonGroup = document.createElement("div");
    buttonGroup.className = "flex gap-2";

    const markReadButton = createButton(
      "Mark as Read",
      "primary",
      "sm",
      false,
      async () => {
        try {
          await firebaseFirestore
            .collection("contact_messages")
            .doc(message.id)
            .update({
              status: "read",
            });

          // Send notification to the user who sent the message
          if (message.userId && message.userId !== "anonymous") {
            const notificationData = {
              userId: message.userId,
              title: "Your Message Has Been Read",
              message: `We have received your message about "${message.subject}". Our team has read it and will contact you shortly based on the information you provided.`,
              timestamp: new Date(),
              read: false,
            };
            await addFirestoreDoc("notifications", notificationData);
          }

          createToast(
            "Updated",
            "Message marked as read and notification sent to user.",
          );
          await fetchMessages();
        } catch (error) {
          console.error("Error updating message:", error);
          createToast("Error", "Could not update message.", "destructive");
        }
      },
    );

    const deleteButton = createButton(
      "Delete",
      "destructive",
      "sm",
      false,
      async () => {
        try {
          await firebaseFirestore
            .collection("contact_messages")
            .doc(message.id)
            .delete();
          createToast("Deleted", "Message deleted.");
          await fetchMessages();
        } catch (error) {
          console.error("Error deleting message:", error);
          createToast("Error", "Could not delete message.", "destructive");
        }
      },
    );

    buttonGroup.appendChild(markReadButton);
    buttonGroup.appendChild(deleteButton);
    cardFooter.appendChild(buttonGroup);
    card.appendChild(cardFooter);

    return card;
  }

  function renderMessages() {
    messagesContainer.innerHTML = "";

    if (allMessages.length > 0) {
      allMessages.forEach((message) => {
        messagesContainer.appendChild(MessageCard({ message: message }));
      });
    } else {
      messagesContainer.innerHTML = "<p>No messages yet.</p>";
    }
  }

  // Auth check and initial load
  onUserChange(async ({ user, isUserLoading }) => {
    if (isUserLoading) {
      messagesContainer.innerHTML = "<p>Loading...</p>";
      return;
    }

    if (!user || user.email !== "admin@gmail.com") {
      window.location.href = "./dashboard.html"; // Redirect non-admin users
      return;
    }

    await fetchMessages(); // Fetch and render messages
  });
});
