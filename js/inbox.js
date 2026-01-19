document.addEventListener("DOMContentLoaded", () => {
  console.log("Inbox page loaded, updating header...");
  updateHeader();

  const notificationsContainer = document.getElementById(
    "notificationsContainer"
  );

  // Subscribe to auth state changes
  const unsubscribe = onUserChange(({ user, isUserLoading }) => {
    console.log("Auth state changed:", {
      user: user ? user.email : null,
      isUserLoading,
    });

    if (!isUserLoading && !user) {
      // User is logged out, redirect to sign-in
      window.location.href = "./sign-in.html";
    } else if (!isUserLoading && user) {
      // User is logged in, load notifications
      console.log("Loading notifications for user:", user.uid);
      loadNotifications();
    }
  });

  async function loadNotifications() {
    notificationsContainer.innerHTML = "<p>Loading notifications...</p>";

    try {
      // Fetch notifications for current user (without orderBy to avoid needing an index)
      const notificationsQuery = firebaseFirestore
        .collection("notifications")
        .where("userId", "==", currentUser.uid);

      let notifications = await getFirestoreCollection(notificationsQuery);
      console.log("Fetched notifications:", notifications);

      // Sort by timestamp in JavaScript (most recent first)
      notifications.sort((a, b) => {
        const timeA = a.timestamp?.toDate?.() || new Date(a.timestamp);
        const timeB = b.timestamp?.toDate?.() || new Date(b.timestamp);
        return timeB - timeA;
      });

      if (notifications.length === 0) {
        notificationsContainer.innerHTML = `
                    <div class="rounded-md bg-muted p-8 text-center">
                        <p class="text-muted-foreground">No notifications yet</p>
                    </div>
                `;
        return;
      }

      notificationsContainer.innerHTML = "";

      notifications.forEach((notification) => {
        const notificationCard = createNotificationCard(notification);
        notificationsContainer.appendChild(notificationCard);
      });
    } catch (error) {
      console.error("Error loading notifications:", error);
      notificationsContainer.innerHTML = `
                <div class="rounded-md bg-destructive/10 p-4 text-destructive">
                    <p><strong>Error:</strong> Could not load notifications. ${error.message}</p>
                </div>
            `;
    }
  }

  function createNotificationCard(notification) {
    const item = document.createElement("div");
    item.className = "notification-item";
    item.style.transition = "all 0.2s ease-out";

    // Image section
    const imgSection = document.createElement("div");
    imgSection.className = "notification-image";
    if (notification.itemImage) {
      imgSection.innerHTML = `<img src="${notification.itemImage}" alt="${notification.itemName}" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
      imgSection.style.backgroundColor = "#e0e0e0";
    }
    item.appendChild(imgSection);

    // Content section
    const contentSection = document.createElement("div");
    contentSection.className = "notification-content";

    const titleSection = document.createElement("div");
    titleSection.style.marginBottom = "0.5rem";
    titleSection.innerHTML = `<div style="font-weight: 600; color: #333; font-size: 1rem;">${
      notification.title
    }</div>
      <div style="font-size: 0.75rem; color: #999; margin-top: 0.25rem;">${formatNotificationTime(
        new Date(notification.timestamp?.toDate?.() || notification.timestamp)
      )}</div>`;
    contentSection.appendChild(titleSection);

    const messageP = document.createElement("p");
    messageP.style.margin = "0.75rem 0 0 0";
    messageP.style.fontSize = "0.9rem";
    messageP.style.color = "#555";
    messageP.textContent = notification.message;
    contentSection.appendChild(messageP);

    const itemInfo = document.createElement("div");
    itemInfo.style.marginTop = "0.75rem";
    itemInfo.style.fontSize = "0.8rem";
    itemInfo.style.color = "#777";
    itemInfo.innerHTML = `<div><strong>Item:</strong> ${
      notification.itemName || "Unknown"
    }</div>
      ${
        notification.claimReason
          ? `<div style="margin-top: 0.25rem;"><strong>Reason:</strong> ${notification.claimReason}</div>`
          : ""
      }`;
    contentSection.appendChild(itemInfo);

    item.appendChild(contentSection);

    // Right section - Badge and button
    const rightSection = document.createElement("div");
    rightSection.className = "notification-actions";

    const badgeVariant =
      notification.status === "Approved" ? "default" : "destructive";
    const badge = createBadge(notification.status, badgeVariant);
    badge.style.fontSize = "0.8rem";
    badge.style.padding = "0.5rem 1rem";
    badge.style.marginBottom = "0.75rem";
    rightSection.appendChild(badge);

    const deleteBtn = createButton(
      "Delete",
      "outline",
      "sm",
      false,
      async () => {
        try {
          deleteBtn.disabled = true;
          await deleteFirestoreDoc("notifications", notification.id);
          item.style.opacity = "0";
          item.style.marginRight = "20px";
          setTimeout(() => item.remove(), 200);
          createToast("Notification deleted", "");
        } catch (error) {
          console.error("Error deleting notification:", error);
          deleteBtn.disabled = false;
          createToast(
            "Error deleting notification",
            error.message,
            "destructive"
          );
        }
      }
    );
    rightSection.appendChild(deleteBtn);

    item.appendChild(rightSection);

    return item;
  }

  function formatNotificationTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  }
});
