"use client"
import React from "react";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { ToastContainer } from "react-toastify";


export default function Providers({ children, session }) {
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <SessionProvider session={session}>
            <ToastContainer position="top-right" autoClose={3000} />
            {mounted ? (
                <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                    {children}
                </ThemeProvider>
            ) : (
                <div style={{ visibility: 'hidden' }}>{children}</div>
            )}
        </SessionProvider>
    )
}



