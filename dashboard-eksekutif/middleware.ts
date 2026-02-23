export { auth as middleware } from "./auth";

export const config = {
    matcher: [
        "/((?!api/auth|api/sync|api/organizations|api/ai|_next/static|_next/image|favicon.ico|icon.png|login).*)",
    ],
};
