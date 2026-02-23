import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                nip: { label: "NIP", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                // Prototype: hardcoded users for demo
                const users = [
                    { id: "1", nip: "admin", name: "Administrator", role: "admin" },
                    { id: "2", nip: "pimpinan", name: "Pimpinan Daerah", role: "executive" },
                    { id: "3", nip: "operator", name: "Operator Data", role: "operator" },
                ];

                const user = users.find((u) => u.nip === credentials?.nip);
                if (user && credentials?.password === "satudata2025") {
                    return {
                        id: user.id,
                        name: user.name,
                        email: `${user.nip}@kalbarprov.go.id`,
                    };
                }
                return null;
            },
        }),
    ],
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isLoginPage = nextUrl.pathname === "/login";

            if (isLoginPage) {
                if (isLoggedIn) return Response.redirect(new URL("/", nextUrl));
                return true;
            }

            return isLoggedIn;
        },
    },
});
