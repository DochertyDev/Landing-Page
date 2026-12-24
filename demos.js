// Only the selected project mounts a demo. Each renderer returns a frame callback.
window.projectDemos = {
  redact(output, status) {
    return (protectedMode) => {
      output.innerText = protectedMode
        ? "Send a quote to\n[NAME_1]\n[EMAIL_1]"
        : "Send a quote to\nAlex Example\nalex@example.com";
      status.textContent = protectedMode ? "Protected" : "Restored";
    };
  },
  time(output, status) {
    return () => {
      const now = new Date();
      output.innerText = ["Europe/London", "Asia/Tokyo"]
        .map(
          (zone) =>
            zone.split("/")[1] +
            "  " +
            now.toLocaleTimeString("en-GB", { timeZone: zone }),
        )
        .join("\n");
      status.textContent = "Browser clock";
    };
  },
  commands(output, status) {
    return (expanded) => {
      output.innerText =
        "/docs Add a setup guide" +
        (expanded ? "\n1. Open the project\n2. Read the README" : "");
      status.textContent = "Sample output";
    };
  },
  scanner(output, status) {
    return (matched) => {
      output.innerText = matched ? "✓ A-101\n✓ A-102" : "□ A-101\n□ A-102";
      status.textContent = matched ? "2 of 2 selected" : "0 of 2 selected";
    };
  },
};
