
const boxes = document.querySelectorAll(".char-box");
const form = document.getElementById("messageForm");
const button = document.getElementById("submitBtn");
const statusText = document.getElementById("status");

boxes[0].focus();

boxes.forEach((box, index) => {

  box.addEventListener("input", () => {
    const characters = Array.from(box.value);

    if (characters.length > 1) {
      box.value = characters[0];
    }

    if (box.value && index < boxes.length - 1) {
      boxes[index + 1].focus();
    }
  });

  box.addEventListener("keydown", (event) => {

    if (
      event.key === "Backspace" &&
      !box.value &&
      index > 0
    ) {
      boxes[index - 1].focus();
    }

    if (
      event.key === "ArrowLeft" &&
      index > 0
    ) {
      boxes[index - 1].focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < boxes.length - 1
    ) {
      boxes[index + 1].focus();
    }

  });

  box.addEventListener("paste", (event) => {
    event.preventDefault();

    const pasted = Array.from(
      event.clipboardData.getData("text")
    ).slice(0, 4);

    pasted.forEach((character, i) => {
      if (boxes[i]) boxes[i].value = character;
    });

    boxes[Math.min(pasted.length, 3)].focus();
  });

});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = Array.from(boxes)
    .map(box => box.value)
    .join("");

  if (Array.from(message).length !== 4) {
    statusText.textContent = "Enter four characters.";
    return;
  }

  if (!document.getElementById("consent").checked) {
    statusText.textContent = "Please agree before submitting.";
    return;
  }

  button.disabled = true;
  statusText.textContent = "Sending...";

  try {
    const response = await fetch("/api/notify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Sending failed.");
    }

    statusText.textContent = "Message sent successfully!";

    boxes.forEach(box => box.value = "");
    boxes[0].focus();

  } catch (error) {
    statusText.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
