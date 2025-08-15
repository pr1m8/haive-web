export function encodedRedirect(
  type: "error" | "success",
  path: string,
  message: string,
) {
  const params = new URLSearchParams();
  if (type === "error") {
    params.set("error", message);
  } else {
    params.set("message", message);
  }

  return Response.redirect(`${path}?${params.toString()}`);
}
