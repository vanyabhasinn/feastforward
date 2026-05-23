import { AuthForm } from "@/components/AuthForm";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "wouter";
import { BackButton } from "@/components/BackButton";

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/20 relative px-4">
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <BackButton fallbackPath="/" />
      </div>
      <div className="absolute top-3 right-3">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm pt-16">
        <AuthForm mode="login" />
        <p className="text-center mt-4 text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/register" className="text-black dark:text-white hover:underline font-semibold">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
