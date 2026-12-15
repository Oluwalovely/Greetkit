export function labelFor(id: string) {
  return (
    (
      {
        "business-name": "Business name",
        "greeting-title": "Greeting title",
        "greeting-message": "Greeting message",
        contact: "Website or contact",
        "business-logo": "Business logo",
      } as Record<string, string>
    )[id] ?? id.replaceAll("-", " ")
  );
}
