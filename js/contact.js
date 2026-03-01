// Contact form handler
document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.getElementById("contactForm");
  const submitButton = document.getElementById("submitButton");

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const subject = document.getElementById("subject").value;
      const message = document.getElementById("message").value;

      try {
        // Get current user if logged in
        const currentUserData = firebaseAuth.currentUser;
        const userId = currentUserData ? currentUserData.uid : "anonymous";

        // Save message to Firestore
        await firebaseFirestore.collection("contact_messages").add({
          name: name,
          email: email,
          subject: subject,
          message: message,
          userId: userId,
          timestamp: new Date(),
          status: "new",
        });

        // Show success message
        createToast(
          "Message Sent!",
          "Your message has been sent successfully. We will get back to you soon.",
        );

        // Reset form
        contactForm.reset();
      } catch (error) {
        console.error("Error sending message:", error);
        createToast(
          "Error",
          "Error sending message. Please try again.",
          "destructive",
        );
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    });
  }
});
