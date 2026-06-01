import dbConnect from "@/lib/dbConnect"
import User from "@/models/User"
import NextAuth from "next-auth"
import GithubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"

export const authOptions = {
    // Configure one or more authentication providers
    providers: [
        GithubProvider({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET
        })
    ],
    callbacks: {
        async jwt({ token, user, account }) {
            console.log("🚀 ~ account:", account)
            console.log("🚀 ~ user:", user)
            console.log("🚀 ~ token:", token)

            if (user) {
                token.id = user.id;
                token.image = user.image || user.profilePicture;
            }
            if (account) {
                token.accessToken = account.access_token;
                token.idToken = account.id_token;
                token.scope = account.scope;
                token.tokenType = account.token_type;
            }
            return token;
        },
        async session({ session, token }) {
            console.log("🚀 ~ session callback token:", token)
            session.user.id = token.id;
            session.user.accessToken = token.accessToken;
            session.user.idToken = token.idToken;
            session.user.scope = token.scope;
            session.user.tokenType = token.tokenType;

            console.log("🚀 ~ session callback session:", session)
            return session
        },
        async signIn({ user, account, profile }) {
            await dbConnect();
            let dbUser = await User.findOne({ email: user.email })
            //if user not found create a new user
            if (!dbUser) {
                dbUser = await User.create({
                    name: profile.name,
                    email: profile.email,
                    profilePicture: profile.picture,
                    isVerified: profile.email_verified ? true : false
                })
            }
            user.id = dbUser._id.toString();
            return true;
        }
    },
    session: {
        strategy: 'jwt',
        maxAge: 90 * 24 * 60 * 60
    },

    pages: {
        signIn: '/user-auth',
    }
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
